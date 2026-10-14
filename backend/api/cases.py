from fastapi import APIRouter, HTTPException, Response, Query
from typing import List, Dict, Any, Optional

from backend.services.dataset_manager import DatasetManager
from backend.models.digital_twin import (
    CaseSummary, CaseMetadata, DigitalTwinSchema, AnatomicalMetrics
)

router = APIRouter(prefix="/api/cases", tags=["cases"])
manager = DatasetManager()

@router.get("", response_model=List[CaseSummary])
def list_cases():
    """
    Returns summary list of all available patient cases across dataset.
    """
    return manager.discover_cases()

@router.get("/{case_id}", response_model=DigitalTwinSchema)
def get_case_digital_twin(case_id: str):
    """
    Returns complete Patient-Specific Digital Twin data model (metadata, metrics, mesh links).
    """
    dt = manager.get_digital_twin(case_id)
    if not dt:
        raise HTTPException(status_code=404, detail=f"Case '{case_id}' not found.")
    return dt

@router.get("/{case_id}/metrics", response_model=AnatomicalMetrics)
def get_case_metrics(case_id: str):
    """
    Returns quantitative anatomical metrics for specified patient case.
    """
    dt = manager.get_digital_twin(case_id)
    if not dt:
        raise HTTPException(status_code=404, detail=f"Case '{case_id}' not found.")
    return dt.metrics

@router.get("/{case_id}/volume-info")
def get_volume_info(case_id: str):
    """
    Returns slice counts along axial, coronal, and sagittal dimensions.
    """
    return manager.get_volume_info(case_id)

@router.get("/{case_id}/slice/axial/thumbnail")
def get_case_thumbnail(case_id: str):
    """
    Returns PNG image thumbnail of central axial CT slice with tumor overlay for patient library card.
    """
    info = manager.get_volume_info(case_id)
    mid_slice = info.get("axial_max", 80) // 2
    png_bytes = manager.render_case_slice_png(
        case_id=case_id,
        plane="axial",
        slice_idx=mid_slice,
        window_center=60.0,
        window_width=150.0,
        show_liver=True,
        show_tumor=True,
        show_hepatic=False,
        show_portal=False
    )
    if not png_bytes:
        raise HTTPException(status_code=404, detail=f"Thumbnail for case '{case_id}' not found.")

    return Response(
        content=png_bytes,
        media_type="image/png",
        headers={"Cache-Control": "public, max-age=86400"}
    )

@router.get("/{case_id}/slice/{plane}/{slice_index}")
def get_slice_image(
    case_id: str,
    plane: str,
    slice_index: int,
    window_center: float = Query(60.0),
    window_width: float = Query(150.0),
    show_liver: bool = Query(True),
    show_tumor: bool = Query(True),
    show_hepatic: bool = Query(True),
    show_portal: bool = Query(True)
):
    """
    Renders 2D CT slice image with optional semi-transparent segmentation overlays.
    """
    plane_clean = plane.lower().strip()
    if plane_clean not in ['axial', 'coronal', 'sagittal']:
        raise HTTPException(status_code=400, detail=f"Invalid plane '{plane}'. Must be axial, coronal, or sagittal.")

    png_bytes = manager.render_case_slice_png(
        case_id=case_id,
        plane=plane_clean,
        slice_idx=slice_index,
        window_center=window_center,
        window_width=window_width,
        show_liver=show_liver,
        show_tumor=show_tumor,
        show_hepatic=show_hepatic,
        show_portal=show_portal
    )

    if not png_bytes:
        raise HTTPException(status_code=404, detail=f"Slice image for case '{case_id}' not found.")

    return Response(
        content=png_bytes,
        media_type="image/png",
        headers={"Cache-Control": "public, max-age=60"}
    )

@router.get("/{case_id}/mesh/{structure}")
def get_structure_mesh(case_id: str, structure: str):
    """
    Returns binary GLB 3D surface mesh for specified anatomical structure.
    """
    structure_clean = structure.lower().strip()
    if structure_clean not in ['liver', 'tumor', 'hepatic_vessels', 'portal_vessels']:
        raise HTTPException(status_code=400, detail=f"Invalid structure '{structure}'.")

    glb_bytes = manager.get_structure_mesh_bytes(case_id, structure_clean)
    if not glb_bytes:
        raise HTTPException(status_code=404, detail=f"3D mesh for structure '{structure}' in case '{case_id}' not found.")

    return Response(
        content=glb_bytes,
        media_type="model/gltf-binary",
        headers={
            "Content-Disposition": f"inline; filename={case_id}_{structure_clean}.glb",
            "Cache-Control": "public, max-age=3600"
        }
    )

@router.post("/{case_id}/reconstruct", response_model=AnatomicalMetrics)
def trigger_reconstruction(case_id: str):
    """
    Triggers dynamic 3D marching cubes surface reconstruction & recalculates anatomical metrics.
    """
    dt = manager.get_digital_twin(case_id)
    if not dt:
        raise HTTPException(status_code=404, detail=f"Case '{case_id}' not found.")
    return manager.reconstruct_digital_twin_metrics(case_id)

@router.get("/compare/{case_id_a}/{case_id_b}")
def compare_cases(case_id_a: str, case_id_b: str):
    """
    Returns side-by-side comparison metrics & preview metadata for two cases.
    """
    dt_a = manager.get_digital_twin(case_id_a)
    dt_b = manager.get_digital_twin(case_id_b)
    if not dt_a or not dt_b:
        raise HTTPException(status_code=404, detail="One or both comparison cases not found.")

    return {
        "case_a": dt_a,
        "case_b": dt_b
    }
