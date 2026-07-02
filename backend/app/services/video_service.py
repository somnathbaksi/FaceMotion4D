from __future__ import annotations

import json
import shutil
import uuid
from pathlib import Path

import cv2
from fastapi import UploadFile

from app.models.schemas import VideoMetadata


ALLOWED_EXTENSIONS = {".mp4", ".mov", ".avi", ".webm"}


def create_project_dirs(storage_root: Path) -> tuple[str, Path]:
    project_id = f"project_{uuid.uuid4().hex[:10]}"
    project_dir = storage_root / project_id
    for name in ("input", "frames", "tracking", "meshes", "depth", "exports", "reports"):
        (project_dir / name).mkdir(parents=True, exist_ok=True)
    return project_id, project_dir


async def save_uploaded_video(file: UploadFile, project_dir: Path) -> Path:
    suffix = Path(file.filename or "input.mp4").suffix.lower()
    if suffix not in ALLOWED_EXTENSIONS:
        raise ValueError(f"Unsupported video format: {suffix}")
    target = project_dir / "input" / f"input{suffix}"
    with target.open("wb") as buffer:
        while chunk := await file.read(1024 * 1024):
            buffer.write(chunk)
    return target


def copy_uploaded_video(source: Path, project_dir: Path) -> Path:
    suffix = source.suffix.lower()
    if suffix not in ALLOWED_EXTENSIONS:
        raise ValueError(f"Unsupported video format: {suffix}")
    target = project_dir / "input" / f"input{suffix}"
    shutil.copy2(source, target)
    return target


def get_video_metadata(video_path: Path) -> VideoMetadata:
    cap = cv2.VideoCapture(str(video_path))
    if not cap.isOpened():
        raise ValueError("Could not open video file")

    width = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH))
    height = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))
    fps = float(cap.get(cv2.CAP_PROP_FPS) or 0)
    frames = int(cap.get(cv2.CAP_PROP_FRAME_COUNT) or 0)
    duration = frames / fps if fps > 0 else 0
    cap.release()

    metadata = VideoMetadata(
        resolution=f"{width}x{height}",
        fps=round(fps, 2),
        duration=round(duration, 2),
        frames=frames,
        size_mb=round(video_path.stat().st_size / (1024 * 1024), 2),
        format=video_path.suffix.lstrip(".").upper(),
    )
    (video_path.parents[1] / "reports" / "metadata.json").write_text(
        metadata.model_dump_json(indent=2),
        encoding="utf-8",
    )
    return metadata


def extract_frames(video_path: Path, frames_dir: Path, stride: int = 10, max_frames: int = 120) -> int:
    cap = cv2.VideoCapture(str(video_path))
    if not cap.isOpened():
        raise ValueError("Could not open video file for frame extraction")

    saved = 0
    frame_index = 0
    while saved < max_frames:
        ok, frame = cap.read()
        if not ok:
            break
        if frame_index % max(1, stride) == 0:
            cv2.imwrite(str(frames_dir / f"frame_{frame_index:06d}.jpg"), frame)
            saved += 1
        frame_index += 1
    cap.release()

    (frames_dir / "manifest.json").write_text(
        json.dumps({"saved_frames": saved, "stride": stride}, indent=2),
        encoding="utf-8",
    )
    return saved
