"""Resolusi path proyek agar notebook dan script portabel."""
from pathlib import Path


def find_project_root(start=None):
    """Cari folder yang memiliki requirements.txt dan folder data."""
    current = Path(start or Path.cwd()).resolve()
    for candidate in [current, *current.parents]:
        if (candidate / "requirements.txt").exists() and (candidate / "data").exists():
            return candidate
    raise FileNotFoundError("Root repo tidak ditemukan; jalankan dari dalam repo.")


PROJECT_ROOT = find_project_root()
DATA = PROJECT_ROOT / "data"
DATA_RAW = DATA / "raw"
DATA_PROCESSED = DATA / "processed"
DATA_ARA = DATA / "ara_practice"
REPORTS = PROJECT_ROOT / "reports"
FIGURES = REPORTS / "figures"
MODELS = PROJECT_ROOT / "models"
ASSETS = PROJECT_ROOT / "docs" / "assets"
NOTEBOOKS = PROJECT_ROOT / "notebooks"
