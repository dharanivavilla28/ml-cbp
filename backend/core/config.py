import os
from pathlib import Path

try:
    from pydantic_settings import BaseSettings
except ImportError:
    class BaseSettings:
        pass

BASE_DIR = Path(__file__).resolve().parent.parent.parent
DATA_DIR = BASE_DIR / "data"
CASES_DIR = DATA_DIR / "cases"
DEMO_DIR = DATA_DIR / "demo_case"

# Ensure data directories exist
CASES_DIR.mkdir(parents=True, exist_ok=True)
DEMO_DIR.mkdir(parents=True, exist_ok=True)

TCIA_API_BASE = "https://services.cancerimagingarchive.net/nbia-api/services/v1"
COLLECTION_NAME = "Colorectal-Liver-Metastases"

# Default Hounsfield Unit (HU) windowing for Liver CT
HU_WINDOW_CENTER = 60
HU_WINDOW_WIDTH = 150

# Default target voxel resolution (mm) for standard resampling
DEFAULT_SPACING = (1.0, 1.0, 1.0)
