# FaceMotion4D Backend

FastAPI backend for the offline MVP.

## Run

```bash
cd backend
py -3.11 -m venv .venv
.venv\Scripts\activate
pip install -r ../requirements.txt
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

## Processing

The backend stores every project under `storage/projects/{project_id}` and keeps data local. It uses OpenCV for video IO and MediaPipe Face Mesh for 468 landmark tracking.
