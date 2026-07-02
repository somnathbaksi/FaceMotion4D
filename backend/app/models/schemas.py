from __future__ import annotations

from datetime import datetime
from typing import Any, Literal

from pydantic import BaseModel, Field


PipelineState = Literal["pending", "processing", "completed", "error"]


class VideoMetadata(BaseModel):
    resolution: str
    fps: float
    duration: float
    frames: int
    size_mb: float
    format: str


class ProjectUploadResponse(BaseModel):
    project_id: str
    filename: str
    metadata: VideoMetadata


class PipelineStep(BaseModel):
    id: int
    name: str
    subtitle: str
    status: PipelineState = "pending"
    time_taken: str = "--:--"
    message: str | None = None


class ProjectStatus(BaseModel):
    project_id: str
    progress: int = 0
    state: PipelineState = "pending"
    steps: list[PipelineStep] = Field(default_factory=list)
    updated_at: datetime = Field(default_factory=datetime.utcnow)
    error: str | None = None


class TrackingStats(BaseModel):
    landmarks: int = 468
    total_frames: int = 0
    tracked_frames: int = 0
    lost_frames: int = 0
    confidence: float = 0
    confidence_series: list[float] = Field(default_factory=list)


class MeshStats(BaseModel):
    vertex_count: int = 0
    model: str = "FM4D-MVP v1.0"


class DepthStats(BaseModel):
    min_depth: float = 0
    max_depth: float = 0
    mean_depth: float = 0
    estimated_error: float = 2.5


class ProjectResults(BaseModel):
    project_id: str
    metadata: VideoMetadata | None = None
    tracking: TrackingStats
    mesh: MeshStats
    depth: DepthStats
    files: dict[str, str] = Field(default_factory=dict)
    preview_urls: dict[str, str] = Field(default_factory=dict)
    pipeline: ProjectStatus | None = None
    landmarks_sample: list[dict[str, Any]] = Field(default_factory=list)
