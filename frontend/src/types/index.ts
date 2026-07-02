export type PipelineState = "pending" | "processing" | "completed" | "error";

export interface VideoMetadata {
  resolution: string;
  fps: number;
  duration: number;
  frames: number;
  size_mb: number;
  format: string;
}

export interface ProjectUploadResponse {
  project_id: string;
  filename: string;
  metadata: VideoMetadata;
}

export interface PipelineStep {
  id: number;
  name: string;
  subtitle: string;
  status: PipelineState;
  time_taken: string;
  message?: string;
}

export interface ProjectStatus {
  project_id: string;
  progress: number;
  state: PipelineState;
  steps: PipelineStep[];
  updated_at: string;
  error?: string;
}

export interface TrackingStats {
  landmarks: number;
  total_frames: number;
  tracked_frames: number;
  lost_frames: number;
  confidence: number;
  confidence_series: number[];
}

export interface MeshStats {
  vertex_count: number;
  model: string;
}

export interface DepthStats {
  min_depth: number;
  max_depth: number;
  mean_depth: number;
  estimated_error: number;
}

export interface Point3D {
  x: number;
  y: number;
  z: number;
}

export interface ProjectResults {
  project_id: string;
  metadata?: VideoMetadata;
  tracking: TrackingStats;
  mesh: MeshStats;
  depth: DepthStats;
  files: Record<string, string>;
  preview_urls: Record<string, string>;
  pipeline?: ProjectStatus;
  landmarks_sample: Array<{ index: number; x: number; y: number; z: number }>;
}

export interface AppState {
  projectId?: string;
  filename?: string;
  metadata?: VideoMetadata;
  videoUrl?: string;
  status?: ProjectStatus;
  results?: ProjectResults;
  error?: string;
}
