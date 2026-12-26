from typing import List, Literal
import math

import numpy as np
from scipy import ndimage
from fastapi import APIRouter, HTTPException, Query
from fastapi.responses import Response
from pydantic import BaseModel, Field, field_validator

from backend.reconstruction.mesh_generator import MeshGenerator
from backend.segmentation.cleanup import clean_binary_mask
from backend.services.dataset_manager import DatasetManager
from backend.services.surgery_simulator import calculate_resection, connected_tumors

router = APIRouter(prefix="/api/cases/{case_id}/surgery", tags=["surgical-simulator"])
manager = DatasetManager()


class SimulationRequest(BaseModel):
    tumor_ids: List[int] = Field(min_length=1, max_length=50)
    margin_mm: float = Field(ge=0, le=50)

    @field_validator("tumor_ids")
    @classmethod
    def valid_tumor_ids(cls, value):
        if any(tid < 1 for tid in value):
            raise ValueError("Tumor IDs must be positive integers.")
        return sorted(set(value))

    @field_validator("margin_mm")
    @classmethod
    def finite_margin(cls, value):
        if not math.isfinite(value):
            raise ValueError("Resection margin must be a finite number.")
        return value


def _case_data(case_id: str):
    if not case_id or case_id in {".", ".."} or "/" in case_id or "\\" in case_id:
        raise HTTPException(status_code=404, detail="Case not found.")
    case_dir = manager._resolve_case_dir(case_id)
    if not case_dir:
        raise HTTPException(status_code=404, detail="Case not found.")
    raw = manager.provider.segment(case_dir)
    liver = clean_binary_mask(raw["liver"][0]) if raw.get("liver") else None
    tumor = clean_binary_mask(raw["tumor"][0]) if raw.get("tumor") else None
    metadata = manager.get_case_metadata(case_id)
    spacing = tuple(float(v) for v in metadata.voxel_spacing_mm) if metadata else (1.0, 1.0, 1.0)
    origin = tuple(float(v) for v in metadata.origin) if metadata else (0.0, 0.0, 0.0)
    return case_dir, liver, tumor, spacing, origin


@router.get("")
def surgery_data(case_id: str):
    """Return component IDs, physical volumes, and available anatomy metadata."""
    _, liver, tumor, spacing, origin = _case_data(case_id)
    tumors = connected_tumors(tumor, spacing, origin)
    return {
        "case_id": case_id,
        "liver_volume_cm3": float(np.count_nonzero(liver) * np.prod(spacing) / 1000.0) if liver is not None else None,
        "voxel_spacing_mm": list(spacing),
        "tumors": [vars(item) for item in tumors],
        "available": bool(liver is not None and np.any(liver) and tumors),
        "disclaimer": "Voxel-based research estimate only. Not a clinical measurement or surgical recommendation.",
    }


@router.post("/simulate")
def simulate_surgery(case_id: str, request: SimulationRequest):
    _, liver, tumor, spacing, _ = _case_data(case_id)
    try:
        result = calculate_resection(liver, tumor, spacing, request.tumor_ids, request.margin_mm)
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc
    return {key: value for key, value in result.items() if not key.endswith("_mask")} | {
        "disclaimer": "Voxel-based research estimate only. Not clinically validated; not medical advice.",
    }


@router.get("/mesh")
def surgery_mesh(
    case_id: str,
    tumor_ids: List[int] = Query(min_length=1),
    margin_mm: float = Query(ge=0, le=50),
    view: Literal["resection", "remaining", "selected-tumors"] = "resection",
):
    """Build a transient GLB overlay; no source segmentation or mesh is written."""
    _, liver, tumor, spacing, origin = _case_data(case_id)
    try:
        result = calculate_resection(liver, tumor, spacing, tumor_ids, margin_mm)
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc
    if view == "resection":
        mask, color = result["resection_mask"], (1.0, 0.28, 0.08, 0.72)
    elif view == "remaining":
        mask, color = result["remaining_mask"], (0.18, 0.78, 0.62, 0.92)
    else:
        labels, _ = ndimage.label(tumor > 0, structure=np.ones((3, 3, 3), dtype=np.uint8))
        mask, color = np.isin(labels, tumor_ids), (1.0, 0.82, 0.2, 1.0)
    try:
        mesh, _ = MeshGenerator.mask_to_mesh(
            mask.astype(np.uint8), voxel_spacing=spacing, origin=origin, step_size=1, smooth_iterations=0
        )
        if mesh is None:
            raise ValueError("The requested region has no renderable surface.")
        mesh.visual.vertex_colors = np.tile(np.asarray(color) * 255, (len(mesh.vertices), 1)).astype(np.uint8)
        body = MeshGenerator.export_mesh_glb(mesh)
    except Exception as exc:
        raise HTTPException(status_code=422, detail=f"Unable to create simulation surface: {exc}") from exc
    return Response(content=body, media_type="model/gltf-binary", headers={"Cache-Control": "no-store"})
