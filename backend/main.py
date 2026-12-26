import os
import sys
from pathlib import Path

ROOT_DIR = Path(__file__).resolve().parent.parent
if str(ROOT_DIR) not in sys.path:
    sys.path.insert(0, str(ROOT_DIR))

import uvicorn
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from backend.api.cases import router as cases_router
from backend.api.survival import router as survival_router
from backend.api.clinical_prediction import router as clinical_router
from backend.api.surgery import router as surgery_router
from backend.services.clinical_prediction_service import clinical_service
from backend.services.dataset_manager import DatasetManager
from backend.core.config import DATA_DIR, DEMO_DIR

app = FastAPI(
    title="LIVERINTEL API",
    description="Backend API for Clinical & Imaging Intelligence Platform - 3D Anatomical Reconstruction & AI Prognostics",
    version="2.0.0"
)

# Enable CORS for local Vite dev server
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include API routers
app.include_router(cases_router)
app.include_router(survival_router)
app.include_router(clinical_router)
app.include_router(surgery_router)

dataset_manager = DatasetManager()

@app.get("/api/health")
def health_check():
    """
    Health check endpoint reporting real readiness across all services.
    """
    clinical_ready = clinical_service.is_ready()
    cases = dataset_manager.discover_cases()
    return {
        "status": "healthy",
        "system": "LIVERINTEL: Clinical & Imaging Intelligence Platform",
        "version": "2.0.0",
        "modules": {
            "imaging": {
                "status": "ready" if len(cases) > 0 else "degraded",
                "available_cases": len(cases),
                "dataset_source": "TCIA CRLM / 3D-IRCADb-01",
                "notes": "Colorectal liver metastases preoperative CT and 3D surface meshes."
            },
            "clinical_prediction": {
                "status": "ready" if clinical_ready else "unavailable",
                "model": "random_forest" if clinical_ready else None,
                "features_count": 49,
                "dataset_source": "UCI HCC Survival",
                "notes": "Trained on development split; evaluated on holdout (N=33)."
            },
            "legacy_radiomics": {
                "status": "ready",
                "notes": "Preoperative radiomic feature analysis from CRLM CT."
            }
        }
    }

# Serve static frontend production build if available
frontend_dist = Path(__file__).parent.parent / "frontend" / "dist"
if frontend_dist.exists():
    app.mount("/", StaticFiles(directory=str(frontend_dist), html=True), name="static")

if __name__ == "__main__":
    uvicorn.run("backend.main:app", host="0.0.0.0", port=8000, reload=True)
