from __future__ import annotations

import json
from pathlib import Path

from app.models.schemas import MeshStats


def _to_vertex(landmark: dict) -> tuple[float, float, float]:
    return (
        round((landmark["x"] - 0.5) * 2.0, 6),
        round((0.5 - landmark["y"]) * 2.0, 6),
        round(-landmark["z"] * 2.0, 6),
    )


def landmarks_to_pointcloud(landmarks: list[dict]) -> list[tuple[float, float, float]]:
    return [_to_vertex(landmark) for landmark in landmarks]


def export_ply(points: list[tuple[float, float, float]], output: Path) -> Path:
    lines = [
        "ply",
        "format ascii 1.0",
        f"element vertex {len(points)}",
        "property float x",
        "property float y",
        "property float z",
        "end_header",
    ]
    lines.extend(f"{x} {y} {z}" for x, y, z in points)
    output.write_text("\n".join(lines) + "\n", encoding="utf-8")
    return output


def export_obj(points: list[tuple[float, float, float]], output: Path) -> Path:
    lines = ["# FaceMotion4D MVP point-cloud OBJ"]
    lines.extend(f"v {x} {y} {z}" for x, y, z in points)
    output.write_text("\n".join(lines) + "\n", encoding="utf-8")
    return output


def create_threejs_json(points: list[tuple[float, float, float]], output: Path) -> Path:
    payload = {
        "model": "FM4D-MVP v1.0",
        "vertex_count": len(points),
        "points": [{"x": x, "y": y, "z": z} for x, y, z in points],
    }
    output.write_text(json.dumps(payload, indent=2), encoding="utf-8")
    return output


def build_reconstruction(landmarks: list[dict], meshes_dir: Path) -> MeshStats:
    points = landmarks_to_pointcloud(landmarks)
    export_ply(points, meshes_dir / "face_pointcloud.ply")
    export_obj(points, meshes_dir / "face_pointcloud.obj")
    create_threejs_json(points, meshes_dir / "face_mesh.json")
    return MeshStats(vertex_count=len(points))
