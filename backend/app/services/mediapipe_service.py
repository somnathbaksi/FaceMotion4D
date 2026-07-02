from __future__ import annotations

import csv
import json
import time
from pathlib import Path
from typing import Callable

import cv2
import mediapipe as mp
import numpy as np

from app.models.schemas import TrackingStats


ProgressCallback = Callable[[int], None]


def _landmark_to_dict(index: int, landmark: object) -> dict[str, float | int]:
    return {
        "index": index,
        "x": float(landmark.x),
        "y": float(landmark.y),
        "z": float(landmark.z),
        "visibility": float(getattr(landmark, "visibility", 1.0) or 1.0),
    }


def process_video_landmarks(
    video_path: Path,
    tracking_dir: Path,
    max_frames: int,
    progress_callback: ProgressCallback | None = None,
) -> tuple[list[dict], TrackingStats, Path | None]:
    if not hasattr(mp, "solutions"):
        raise RuntimeError(
            "MediaPipe legacy Face Mesh API is unavailable. Use Python 3.11/3.12 "
            "and install the pinned requirements so mediapipe==0.10.14 provides mediapipe.solutions."
        )

    cap = cv2.VideoCapture(str(video_path))
    if not cap.isOpened():
        raise ValueError("Could not open video for MediaPipe processing")

    total_frames = int(cap.get(cv2.CAP_PROP_FRAME_COUNT) or 0)
    fps = float(cap.get(cv2.CAP_PROP_FPS) or 30) or 30
    width = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH) or 640)
    height = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT) or 480)
    process_limit = min(total_frames or max_frames, max_frames)

    preview_path = tracking_dir / "tracking_preview.mp4"
    writer = cv2.VideoWriter(
        str(preview_path),
        cv2.VideoWriter_fourcc(*"mp4v"),
        fps,
        (width, height),
    )

    mp_face_mesh = mp.solutions.face_mesh
    mp_drawing = mp.solutions.drawing_utils
    mp_styles = mp.solutions.drawing_styles

    frames: list[dict] = []
    confidence_series: list[float] = []
    tracked_frames = 0
    frame_index = 0

    started = time.perf_counter()
    with mp_face_mesh.FaceMesh(
        static_image_mode=False,
        max_num_faces=1,
        refine_landmarks=False,
        min_detection_confidence=0.5,
        min_tracking_confidence=0.5,
    ) as face_mesh:
        while frame_index < process_limit:
            ok, frame = cap.read()
            if not ok:
                break

            rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
            result = face_mesh.process(rgb)
            landmarks = []
            confidence = 0.0

            if result.multi_face_landmarks:
                face_landmarks = result.multi_face_landmarks[0]
                landmarks = [
                    _landmark_to_dict(i, landmark)
                    for i, landmark in enumerate(face_landmarks.landmark[:468])
                ]
                tracked_frames += 1
                confidence = 0.9 + min(0.09, len(landmarks) / 4680)
                mp_drawing.draw_landmarks(
                    image=frame,
                    landmark_list=face_landmarks,
                    connections=mp_face_mesh.FACEMESH_TESSELATION,
                    landmark_drawing_spec=None,
                    connection_drawing_spec=mp_styles.get_default_face_mesh_tesselation_style(),
                )

            confidence_series.append(round(confidence * 100, 2))
            frames.append(
                {
                    "frame": frame_index,
                    "timestamp": round(frame_index / fps, 4),
                    "detected": bool(landmarks),
                    "confidence": round(confidence * 100, 2),
                    "landmarks": landmarks,
                }
            )
            writer.write(frame)
            frame_index += 1
            if progress_callback and process_limit:
                progress_callback(int((frame_index / process_limit) * 100))

    cap.release()
    writer.release()

    lost_frames = max(0, frame_index - tracked_frames)
    confidence = (tracked_frames / frame_index * 100) if frame_index else 0
    stats = TrackingStats(
        landmarks=468,
        total_frames=total_frames,
        tracked_frames=tracked_frames,
        lost_frames=lost_frames,
        confidence=round(confidence, 2),
        confidence_series=confidence_series,
    )

    save_tracking_json(frames, stats, tracking_dir)
    save_tracking_csv(frames, tracking_dir)
    (tracking_dir / "timing.json").write_text(
        json.dumps({"seconds": round(time.perf_counter() - started, 3)}, indent=2),
        encoding="utf-8",
    )
    return frames, stats, preview_path if preview_path.exists() else None


def save_tracking_json(frames: list[dict], stats: TrackingStats, tracking_dir: Path) -> Path:
    output = tracking_dir / "landmarks.json"
    output.write_text(
        json.dumps({"stats": stats.model_dump(), "frames": frames}, indent=2),
        encoding="utf-8",
    )
    return output


def save_tracking_csv(frames: list[dict], tracking_dir: Path) -> Path:
    output = tracking_dir / "tracking.csv"
    with output.open("w", newline="", encoding="utf-8") as handle:
        writer = csv.writer(handle)
        writer.writerow(["frame", "timestamp", "landmark", "x", "y", "z", "confidence"])
        for frame in frames:
            for landmark in frame["landmarks"]:
                writer.writerow(
                    [
                        frame["frame"],
                        frame["timestamp"],
                        landmark["index"],
                        landmark["x"],
                        landmark["y"],
                        landmark["z"],
                        frame["confidence"],
                    ]
                )
    return output


def representative_landmarks(frames: list[dict]) -> list[dict]:
    detected = [frame["landmarks"] for frame in frames if frame.get("landmarks")]
    if not detected:
        return []
    stacked = np.array([[[lm["x"], lm["y"], lm["z"]] for lm in landmarks] for landmarks in detected])
    mean_points = stacked.mean(axis=0)
    return [
        {"index": int(index), "x": float(point[0]), "y": float(point[1]), "z": float(point[2])}
        for index, point in enumerate(mean_points)
    ]
