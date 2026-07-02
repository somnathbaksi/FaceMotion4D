from __future__ import annotations

import json
from pathlib import Path

import cv2
import numpy as np

from app.models.schemas import DepthStats


def compute_depth_stats(landmarks: list[dict]) -> DepthStats:
    if not landmarks:
        return DepthStats()
    z_values = np.array([landmark["z"] for landmark in landmarks], dtype=np.float32)
    near = float(z_values.min())
    far = float(z_values.max())
    mean = float(z_values.mean())
    return DepthStats(
        min_depth=round(abs(near), 4),
        max_depth=round(abs(far), 4),
        mean_depth=round(abs(mean), 4),
        estimated_error=2.5,
    )


def create_depth_heatmap(landmarks: list[dict], output: Path, size: tuple[int, int] = (900, 520)) -> Path:
    width, height = size
    canvas = np.zeros((height, width), dtype=np.float32)
    if landmarks:
        z_values = np.array([landmark["z"] for landmark in landmarks], dtype=np.float32)
        z_min = float(z_values.min())
        z_range = float(z_values.max() - z_min) or 1.0
        for landmark in landmarks:
            x = int(np.clip(landmark["x"], 0, 1) * (width - 1))
            y = int(np.clip(landmark["y"], 0, 1) * (height - 1))
            value = 1.0 - ((float(landmark["z"]) - z_min) / z_range)
            cv2.circle(canvas, (x, y), 12, value, -1)
        canvas = cv2.GaussianBlur(canvas, (0, 0), 18)

    normalized = cv2.normalize(canvas, None, 0, 255, cv2.NORM_MINMAX).astype(np.uint8)
    colored = cv2.applyColorMap(normalized, cv2.COLORMAP_TURBO)
    cv2.imwrite(str(output), colored)
    return output


def build_depth_outputs(landmarks: list[dict], depth_dir: Path) -> DepthStats:
    stats = compute_depth_stats(landmarks)
    create_depth_heatmap(landmarks, depth_dir / "depth_heatmap.png")
    (depth_dir / "depth_stats.json").write_text(stats.model_dump_json(indent=2), encoding="utf-8")
    return stats
