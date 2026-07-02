from functools import lru_cache
from pathlib import Path

from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    app_name: str = "FaceMotion4D"
    api_prefix: str = "/api"
    host: str = "127.0.0.1"
    port: int = 8000
    storage_root: Path = Path(__file__).resolve().parents[2] / "storage" / "projects"
    max_process_frames: int = 900
    frame_extract_stride: int = 10
    cors_origins: list[str] = ["http://localhost:5173", "http://127.0.0.1:5173"]


@lru_cache
def get_settings() -> Settings:
    settings = Settings()
    settings.storage_root.mkdir(parents=True, exist_ok=True)
    return settings
