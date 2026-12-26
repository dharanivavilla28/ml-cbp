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
from backend.api.surgery import router as surgery_router
from backend.core.config import DATA_DIR, DEMO_DIR

app = FastAPI(
    title="Patient-Specific Digital Twin API",
    description="Backend API for Personalized Liver Surgery Planning - Phase 1 Anatomical Reconstruction & AI Prognostics",
    version="1.0.0"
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
app.include_router(surgery_router)

@app.get("/api/health")
def health_check():
    """
    Health check endpoint.
    """
    return {
        "status": "healthy",
        "phase": 1,
        "system": "Patient-Specific Digital Twin for Personalized Liver Surgery",
        "dataset_dir_exists": DATA_DIR.exists()
    }

# Serve static frontend production build if available
frontend_dist = Path(__file__).parent.parent / "frontend" / "dist"
if frontend_dist.exists():
    app.mount("/", StaticFiles(directory=str(frontend_dist), html=True), name="static")

if __name__ == "__main__":
    uvicorn.run("backend.main:app", host="0.0.0.0", port=8000, reload=True)
