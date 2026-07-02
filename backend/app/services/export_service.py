from __future__ import annotations

import zipfile
from pathlib import Path


def create_project_zip(project_dir: Path) -> Path:
    exports_dir = project_dir / "exports"
    exports_dir.mkdir(parents=True, exist_ok=True)
    zip_path = exports_dir / f"{project_dir.name}_export.zip"
    with zipfile.ZipFile(zip_path, "w", zipfile.ZIP_DEFLATED) as archive:
        for path in project_dir.rglob("*"):
            if path.is_file() and path != zip_path:
                archive.write(path, path.relative_to(project_dir))
    return zip_path
