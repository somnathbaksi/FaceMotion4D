# Architecture

FaceMotion4D is split into a local browser frontend and a local FastAPI backend.

```text
React Dashboard -> FastAPI API -> OpenCV + MediaPipe -> Project Storage
```

## Backend Modules

- `video_service.py`: upload storage, metadata, frame extraction
- `mediapipe_service.py`: face mesh tracking, JSON/CSV, overlay preview
- `reconstruction_service.py`: landmark point cloud, OBJ, PLY, Three.js JSON
- `depth_service.py`: z-value pseudo-depth heatmap and stats
- `export_service.py`: project ZIP export

## Frontend Modules

- Layout components reproduce the dark dashboard shell
- Cards map directly to video, reconstruction, pipeline, tracking, depth, and export panels
- Routes provide dashboard, upload, reconstruction, tracking, export, and settings views

## MVP Reconstruction

The first release does not estimate a parametric face model. It converts MediaPipe normalized 3D landmarks into a browser-visible point cloud and exportable OBJ/PLY files.
