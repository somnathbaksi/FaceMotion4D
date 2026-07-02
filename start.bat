@echo off
setlocal

if not exist backend\.venv (
  py -3.11 -m venv backend\.venv || python -m venv backend\.venv
)

call backend\.venv\Scripts\activate
python -m pip install --upgrade pip
pip install -r requirements.txt

start "FaceMotion4D API" cmd /k "cd /d %cd%\backend && .venv\Scripts\activate && uvicorn app.main:app --reload --host 127.0.0.1 --port 8000"

cd frontend
if not exist node_modules (
  npm install
)
npm run dev
