from __future__ import annotations

import json
import shutil
import time
from datetime import datetime
from pathlib import Path

from fastapi import APIRouter, BackgroundTasks, File, HTTPException, UploadFile
from fastapi.responses import FileResponse

from app.core.config import get_settings
from app.models.schemas import (
    DepthStats,
    MeshStats,
    PipelineStep,
    ProjectResults,
    ProjectStatus,
    ProjectUploadResponse,
    TrackingStats,
    VideoMetadata,
)
from app.services.depth_service import build_depth_outputs
from app.services.export_service import create_project_zip
from app.services.mediapipe_service import process_video_landmarks, representative_landmarks
from app.services.reconstruction_service import build_reconstruction
from app.services.video_service import create_project_dirs, extract_frames, get_video_metadata, save_uploaded_video


router = APIRouter()
settings = get_settings()
PROJECT_STATUS: dict[str, ProjectStatus] = {}


PIPELINE_TEMPLATE = [
    ("Face Detection", "MediaPipe Face Mesh"),
    ("Frame Extraction", "OpenCV selected frames"),
    ("Depth Estimation", "Pseudo-depth from landmark z"),
    ("Canonical Coordinates", "Normalized face space"),
    ("Dense Tracking", "468-point temporal tracking"),
    ("4D Reconstruction", "Point cloud export"),
]


def default_steps() -> list[PipelineStep]:
    return [
        PipelineStep(id=index + 1, name=name, subtitle=subtitle)
        for index, (name, subtitle) in enumerate(PIPELINE_TEMPLATE)
    ]


def project_dir(project_id: str) -> Path:
    candidate = (settings.storage_root / project_id).resolve()
    root = settings.storage_root.resolve()
    if root not in candidate.parents and candidate != root:
        raise HTTPException(status_code=400, detail="Invalid project id")
    if not candidate.exists():
        raise HTTPException(status_code=404, detail="Project not found")
    return candidate


def get_status(project_id: str) -> ProjectStatus:
    if project_id not in PROJECT_STATUS:
        PROJECT_STATUS[project_id] = ProjectStatus(project_id=project_id, steps=default_steps())
    return PROJECT_STATUS[project_id]


def set_step(project_id: str, step_id: int, status: str, message: str | None = None, seconds: float | None = None) -> None:
    state = get_status(project_id)
    for step in state.steps:
        if step.id == step_id:
            step.status = status  # type: ignore[assignment]
            step.message = message
            if seconds is not None:
                step.time_taken = f"00:{int(seconds):02d}" if seconds < 60 else f"{int(seconds // 60):02d}:{int(seconds % 60):02d}"
            break
    state.updated_at = datetime.utcnow()


def set_progress(project_id: str, progress: int, state: str = "processing") -> None:
    current = get_status(project_id)
    current.progress = max(0, min(100, progress))
    current.state = state  # type: ignore[assignment]
    current.updated_at = datetime.utcnow()


def find_input_video(folder: Path) -> Path:
    input_dir = folder / "input"
    for path in input_dir.iterdir():
        if path.is_file():
            return path
    raise FileNotFoundError("Input video not found")


def read_json(path: Path, default: dict | list | None = None):
    if not path.exists():
        return default
    return json.loads(path.read_text(encoding="utf-8"))


def public_url(path: Path, folder: Path) -> str:
    return f"/projects-storage/{folder.name}/{path.relative_to(folder).as_posix()}"


def run_processing(project_id: str) -> None:
    folder = project_dir(project_id)
    status = get_status(project_id)
    status.state = "processing"
    status.error = None
    status.progress = 1
    try:
        video_path = find_input_video(folder)

        started = time.perf_counter()
        set_step(project_id, 1, "processing")
        frames, tracking_stats, preview = process_video_landmarks(
            video_path,
            folder / "tracking",
            max_frames=settings.max_process_frames,
            progress_callback=lambda percent: set_progress(project_id, min(40, 5 + int(percent * 0.35))),
        )
        set_step(project_id, 1, "completed", seconds=time.perf_counter() - started)

        started = time.perf_counter()
        set_step(project_id, 2, "processing")
        saved_frames = extract_frames(
            video_path,
            folder / "frames",
            stride=settings.frame_extract_stride,
            max_frames=120,
        )
        set_step(project_id, 2, "completed", f"{saved_frames} frames saved", time.perf_counter() - started)
        set_progress(project_id, 50)

        landmarks = representative_landmarks(frames)

        started = time.perf_counter()
        set_step(project_id, 3, "processing")
        depth_stats = build_depth_outputs(landmarks, folder / "depth")
        set_step(project_id, 3, "completed", seconds=time.perf_counter() - started)
        set_progress(project_id, 65)

        started = time.perf_counter()
        set_step(project_id, 4, "processing")
        (folder / "reports" / "canonical_landmarks.json").write_text(
            json.dumps({"landmarks": landmarks}, indent=2),
            encoding="utf-8",
        )
        set_step(project_id, 4, "completed", seconds=time.perf_counter() - started)
        set_progress(project_id, 75)

        started = time.perf_counter()
        set_step(project_id, 5, "processing")
        (folder / "reports" / "tracking_stats.json").write_text(
            tracking_stats.model_dump_json(indent=2),
            encoding="utf-8",
        )
        set_step(project_id, 5, "completed", seconds=time.perf_counter() - started)
        set_progress(project_id, 86)

        started = time.perf_counter()
        set_step(project_id, 6, "processing")
        mesh_stats = build_reconstruction(landmarks, folder / "meshes")
        create_project_zip(folder)
        (folder / "reports" / "mesh_stats.json").write_text(mesh_stats.model_dump_json(indent=2), encoding="utf-8")
        (folder / "reports" / "depth_stats.json").write_text(depth_stats.model_dump_json(indent=2), encoding="utf-8")
        if preview and preview.exists():
            shutil.copy2(preview, folder / "exports" / "tracking_preview.mp4")
        set_step(project_id, 6, "completed", seconds=time.perf_counter() - started)
        set_progress(project_id, 100, "completed")
    except Exception as exc:
        current = get_status(project_id)
        current.state = "error"
        current.error = str(exc)
        for step in current.steps:
            if step.status == "processing":
                step.status = "error"
                step.message = str(exc)
                break
        current.updated_at = datetime.utcnow()


@router.get("/health")
def health() -> dict:
    return {
        "status": "ok",
        "app": settings.app_name,
        "mode": "offline",
        "processing": "mediapipe-opencv-cpu",
    }


@router.post("/projects/upload", response_model=ProjectUploadResponse)
async def upload_project(file: UploadFile = File(...)) -> ProjectUploadResponse:
    try:
        project_id, folder = create_project_dirs(settings.storage_root)
        video_path = await save_uploaded_video(file, folder)
        metadata = get_video_metadata(video_path)
        PROJECT_STATUS[project_id] = ProjectStatus(project_id=project_id, steps=default_steps())
        return ProjectUploadResponse(project_id=project_id, filename=file.filename or video_path.name, metadata=metadata)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@router.post("/projects/webcam", response_model=ProjectUploadResponse)
async def webcam_project(file: UploadFile = File(...)) -> ProjectUploadResponse:
    return await upload_project(file)


@router.post("/projects/{project_id}/process", response_model=ProjectStatus)
def process_project(project_id: str, background_tasks: BackgroundTasks) -> ProjectStatus:
    project_dir(project_id)
    status = get_status(project_id)
    if status.state == "processing":
        return status
    PROJECT_STATUS[project_id] = ProjectStatus(project_id=project_id, state="processing", progress=1, steps=default_steps())
    background_tasks.add_task(run_processing, project_id)
    return PROJECT_STATUS[project_id]


@router.get("/projects/{project_id}/status", response_model=ProjectStatus)
def project_status(project_id: str) -> ProjectStatus:
    project_dir(project_id)
    return get_status(project_id)


@router.get("/projects/{project_id}/results", response_model=ProjectResults)
def project_results(project_id: str) -> ProjectResults:
    folder = project_dir(project_id)
    metadata_data = read_json(folder / "reports" / "metadata.json")
    tracking_data = read_json(folder / "reports" / "tracking_stats.json")
    mesh_data = read_json(folder / "reports" / "mesh_stats.json")
    depth_data = read_json(folder / "reports" / "depth_stats.json")
    landmarks_data = read_json(folder / "reports" / "canonical_landmarks.json", {"landmarks": []})

    files = {
        "json": "tracking/landmarks.json",
        "csv": "tracking/tracking.csv",
        "ply": "meshes/face_pointcloud.ply",
        "obj": "meshes/face_pointcloud.obj",
        "mesh_json": "meshes/face_mesh.json",
        "depth_png": "depth/depth_heatmap.png",
        "zip": f"exports/{project_id}_export.zip",
        "mp4": "exports/tracking_preview.mp4",
    }
    existing_files = {
        key: public_url(folder / relative, folder)
        for key, relative in files.items()
        if (folder / relative).exists()
    }
    return ProjectResults(
        project_id=project_id,
        metadata=VideoMetadata(**metadata_data) if metadata_data else None,
        tracking=TrackingStats(**tracking_data) if tracking_data else TrackingStats(),
        mesh=MeshStats(**mesh_data) if mesh_data else MeshStats(),
        depth=DepthStats(**depth_data) if depth_data else DepthStats(),
        files=existing_files,
        preview_urls=existing_files,
        pipeline=get_status(project_id),
        landmarks_sample=landmarks_data.get("landmarks", []) if isinstance(landmarks_data, dict) else [],
    )


@router.get("/projects/{project_id}/landmarks")
def project_landmarks(project_id: str) -> dict:
    folder = project_dir(project_id)
    data = read_json(folder / "tracking" / "landmarks.json")
    if data is None:
        raise HTTPException(status_code=404, detail="Landmarks not available yet")
    return data


@router.get("/projects/{project_id}/mesh")
def project_mesh(project_id: str) -> dict:
    folder = project_dir(project_id)
    data = read_json(folder / "meshes" / "face_mesh.json")
    if data is None:
        raise HTTPException(status_code=404, detail="Mesh not available yet")
    return data


@router.get("/projects/{project_id}/export")
def export_project(project_id: str) -> FileResponse:
    folder = project_dir(project_id)
    zip_path = create_project_zip(folder)
    return FileResponse(zip_path, media_type="application/zip", filename=zip_path.name)
