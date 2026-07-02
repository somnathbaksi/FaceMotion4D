# FaceMotion4D

Offline 4D face reconstruction and dense facial motion tracking from video.

FaceMotion4D is a local-first MVP that uses MediaPipe Face Mesh and OpenCV to process face videos on normal laptops. It provides a dark research-dashboard UI, video upload and webcam recording, 468-point face tracking, MVP 3D point-cloud reconstruction, pseudo-depth visualization, and downloadable exports.

Repository: https://github.com/somnathbaksi/FaceMotion4D

## MVP Scope

This first GitHub version intentionally uses the offline CPU path:

- MediaPipe Face Mesh for 468 face landmarks
- OpenCV for video metadata, frame extraction, and tracking previews
- FastAPI for local processing APIs
- React, Vite, TypeScript, Tailwind CSS, and Three.js for the dashboard

Advanced GPU reconstruction with Face Anything, DECA, FLAME, PyTorch3D, and neural depth models is documented as future work, not required for the MVP.

## Features

- Upload MP4, MOV, AVI, or WEBM videos
- Record webcam video in the browser and process it locally
- Extract selected frames into per-project folders
- Track 468 MediaPipe face landmarks frame by frame
- Export landmark JSON and CSV files
- Generate OBJ and PLY point-cloud reconstructions
- Render a 3D point cloud in the browser with orbit controls
- Generate a colorful pseudo-depth heatmap from landmark z-values
- Show live processing pipeline status and progress
- Export the full project as a ZIP
- Keep videos and face data on the local machine

## Privacy

FaceMotion4D does not call cloud APIs and does not upload face data anywhere. Uploaded and recorded videos are stored only under `backend/storage/projects/{project_id}` on your machine.

## Tech Stack

Frontend:

- React + Vite + TypeScript
- Tailwind CSS
- Three.js / React Three Fiber
- Lucide React icons
- Framer Motion-ready stack
- Recharts

Backend:

- Python 3.11 or 3.12 recommended for the legacy MediaPipe Face Mesh API
- FastAPI
- OpenCV
- MediaPipe Face Mesh
- NumPy
- Pandas
- Uvicorn
- python-multipart

## Quick Start

Windows:

```bat
start.bat
```

Linux/macOS:

```bash
chmod +x start.sh
./start.sh
```

Manual backend:

```bash
cd backend
py -3.11 -m venv .venv
.venv\Scripts\activate
pip install -r ../requirements.txt
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

Manual frontend:

```bash
cd frontend
npm install
npm run dev
```

Open:

- Frontend: http://localhost:5173
- Backend: http://localhost:8000
- API docs: http://localhost:8000/docs

## Workflow

1. Open the dashboard.
2. Upload a video or record from webcam.
3. Review video metadata.
4. Click **Start Processing**.
5. Watch the pipeline update.
6. Inspect tracking, 3D reconstruction, and depth map panels.
7. Download OBJ, PLY, JSON, CSV, MP4 preview, or full ZIP export.

## API Endpoints

- `GET /api/health`
- `POST /api/projects/upload`
- `POST /api/projects/webcam`
- `POST /api/projects/{project_id}/process`
- `GET /api/projects/{project_id}/status`
- `GET /api/projects/{project_id}/results`
- `GET /api/projects/{project_id}/landmarks`
- `GET /api/projects/{project_id}/mesh`
- `GET /api/projects/{project_id}/export`

## Project Storage

Each upload creates:

```text
backend/storage/projects/{project_id}/
  input/
  frames/
  tracking/
  meshes/
  depth/
  exports/
  reports/
```

Generated videos, frames, exports, caches, environments, `node_modules`, and model weights are excluded from Git.

## Limitations

- MVP reconstruction is a MediaPipe landmark point cloud, not a dense FLAME/DECA mesh.
- Pseudo-depth is derived from landmark z-values and is not metric depth.
- Processing is CPU-friendly but long videos can still take time.
- The backend keeps live job status in memory; generated files remain on disk.
- The pinned MVP uses the legacy MediaPipe Face Mesh namespace. Use Python 3.11/3.12 for best compatibility.

## Roadmap

- Optional Face Anything integration
- DECA / FLAME parametric face reconstruction
- PyTorch3D rendering
- GPU acceleration mode
- Dense optical flow refinement
- Batch project management
- Better calibrated depth estimation

## Ethical Use

This project is for reconstruction, animation, medical analysis, research, education, and avatar creation with consent. Do not use it for surveillance, identity theft, deepfake abuse, impersonation, or non-consensual face processing.

## License

MIT License. See [LICENSE](LICENSE).
