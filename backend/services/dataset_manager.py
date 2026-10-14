import os
import json
import numpy as np
from pathlib import Path
from typing import List, Dict, Any, Optional
from datetime import datetime

from backend.core.config import CASES_DIR, DEMO_DIR
from backend.models.digital_twin import (
    CaseSummary, CaseMetadata, DigitalTwinSchema, AnatomicalMetrics
)
from backend.preprocessing.image_processor import ImageProcessor
from backend.segmentation.provider import GroundTruthSegmentationProvider
from backend.segmentation.cleanup import clean_binary_mask
from backend.reconstruction.mesh_generator import MeshGenerator
from backend.measurements.anatomical_analyzer import AnatomicalAnalyzer

class DatasetManager:
    """
    Manages multi-case discovery, 2D slice rendering, 3D digital twin reconstruction,
    volume caching, and case comparison across all patient cases.
    """

    def __init__(self):
        self.provider = GroundTruthSegmentationProvider()
        self._ct_cache = {} # Cache CT data arrays & mask arrays in memory
        self._meta_cache = {}

    def discover_cases(self) -> List[CaseSummary]:
        cases = []

        # 1. Discover demo cases
        if DEMO_DIR.exists():
            for case_path in DEMO_DIR.iterdir():
                if case_path.is_dir() and not case_path.name.startswith('.'):
                    summary = self._get_or_build_case_summary(case_path, is_demo=True)
                    cases.append(summary)

        # 2. Discover main dataset cases
        if CASES_DIR.exists():
            for case_path in CASES_DIR.iterdir():
                if case_path.is_dir() and not case_path.name.startswith('.'):
                    summary = self._get_or_build_case_summary(case_path, is_demo=False)
                    cases.append(summary)

        return cases

    def _get_or_build_case_summary(self, case_dir: Path, is_demo: bool) -> CaseSummary:
        case_id = case_dir.name
        meta = self.get_case_metadata(case_id)
        metrics = self.get_case_metrics_cached(case_id)

        dataset_source = "TCIA Colorectal Liver Metastases (CRLM)" if not is_demo else "3D-IRCADb-01 / Research Demo"
        provenance_tag = "DEMO DATA" if is_demo else "REAL PUBLIC DATA"

        return CaseSummary(
            case_id=case_id,
            dataset_source=dataset_source,
            has_ct=meta.has_ct if meta else True,
            has_liver=meta.has_liver if meta else True,
            has_tumor=meta.has_tumor if meta else True,
            has_hepatic_vessels=meta.has_hepatic_vessels if meta else True,
            has_portal_vessels=meta.has_portal_vessels if meta else True,
            is_demo=is_demo,
            provenance_tag=provenance_tag,
            liver_volume_cm3=metrics.liver_volume_cm3 if metrics else 0.0,
            tumor_volume_cm3=metrics.tumor_volume_cm3 if metrics else 0.0,
            tumor_burden_percent=metrics.tumor_burden_percent if metrics else 0.0,
            tumor_count=metrics.tumor_count if metrics else 0,
            thumbnail_url=f"/api/cases/{case_id}/slice/axial/thumbnail"
        )

    def get_case_metadata(self, case_id: str) -> Optional[CaseMetadata]:
        case_dir = self._resolve_case_dir(case_id)
        if not case_dir or not case_dir.exists():
            return None

        is_demo = "demo" in case_dir.parent.name.lower() or case_id.startswith("CRLM-CT-001") or case_id.startswith("CRLM-CT-002") or "IRCAD" in case_id
        masks = self.provider.segment(case_dir)
        has_ct = self._has_ct_image(case_dir)

        ct_file = self._find_ct_file(case_dir)
        spacing = [1.0, 1.0, 1.0]
        dims = [512, 512, 100]
        origin = [0.0, 0.0, 0.0]
        direction = [1.0, 0.0, 0.0, 0.0, 1.0, 0.0, 0.0, 0.0, 1.0]

        if ct_file:
            try:
                _, ct_meta = ImageProcessor.load_image(ct_file)
                spacing = ct_meta.get("spacing", spacing)
                dims = ct_meta.get("dimensions_px", dims)
                origin = ct_meta.get("origin", origin)
                direction = ct_meta.get("direction", direction)
            except Exception as e:
                print(f"Error reading CT meta for {case_id}: {e}")

        dataset_source = "TCIA Colorectal Liver Metastases (CRLM)" if not is_demo else "3D-IRCADb-01 / Research Demo"
        provenance_tag = "DEMO DATA" if is_demo else "REAL PUBLIC DATA"

        return CaseMetadata(
            case_id=case_id,
            dataset_source=dataset_source,
            dataset_url="https://www.cancerimagingarchive.net/collection/colorectal-liver-metastases/" if not is_demo else "https://www.ircad.fr/research-and-development/data-sets/",
            voxel_spacing_mm=[float(s) for s in spacing],
            dimensions_px=[int(d) for d in dims],
            origin=[float(o) for o in origin],
            direction=[float(d) for d in direction],
            has_ct=has_ct,
            has_liver=masks.get('liver') is not None,
            has_tumor=masks.get('tumor') is not None,
            has_hepatic_vessels=masks.get('hepatic_vessels') is not None,
            has_portal_vessels=masks.get('portal_vessels') is not None,
            is_demo=is_demo,
            provenance_tag=provenance_tag
        )

    def get_case_metrics_cached(self, case_id: str) -> AnatomicalMetrics:
        case_dir = self._resolve_case_dir(case_id)
        if not case_dir:
            return AnatomicalMetrics()

        metrics_file = case_dir / "metrics.json"
        if metrics_file.exists():
            try:
                with open(metrics_file, "r") as f:
                    return AnatomicalMetrics(**json.load(f))
            except Exception:
                pass
        return self.reconstruct_digital_twin_metrics(case_id)

    def get_digital_twin(self, case_id: str) -> Optional[DigitalTwinSchema]:
        metadata = self.get_case_metadata(case_id)
        if not metadata: return None

        metrics = self.get_case_metrics_cached(case_id)

        structures_available = []
        if metadata.has_liver: structures_available.append("liver")
        if metadata.has_tumor: structures_available.append("tumor")
        if metadata.has_hepatic_vessels: structures_available.append("hepatic_vessels")
        if metadata.has_portal_vessels: structures_available.append("portal_vessels")

        mesh_urls = {
            struct: f"/api/cases/{case_id}/mesh/{struct}"
            for struct in structures_available
        }

        return DigitalTwinSchema(
            patient_id=case_id,
            case_id=case_id,
            metadata=metadata,
            metrics=metrics,
            structures_available=structures_available,
            mesh_urls=mesh_urls,
            created_at=datetime.utcnow().isoformat()
        )

    def reconstruct_digital_twin_metrics(self, case_id: str) -> AnatomicalMetrics:
        case_dir = self._resolve_case_dir(case_id)
        if not case_dir: return AnatomicalMetrics()

        masks = self.provider.segment(case_dir)
        meta = self.get_case_metadata(case_id)
        voxel_spacing = tuple(meta.voxel_spacing_mm) if meta else (1.0, 1.0, 1.0)
        origin = tuple(meta.origin) if meta else (0.0, 0.0, 0.0)

        liver_arr = clean_binary_mask(masks['liver'][0]) if masks.get('liver') else None
        tumor_arr = clean_binary_mask(masks['tumor'][0]) if masks.get('tumor') else None
        hepatic_arr = clean_binary_mask(masks['hepatic_vessels'][0]) if masks.get('hepatic_vessels') else None
        portal_arr = clean_binary_mask(masks['portal_vessels'][0]) if masks.get('portal_vessels') else None

        metrics = AnatomicalAnalyzer.compute_all_metrics(
            liver_mask=liver_arr,
            tumor_mask=tumor_arr,
            hepatic_mask=hepatic_arr,
            portal_mask=portal_arr,
            voxel_spacing=voxel_spacing,
            origin=origin
        )

        try:
            with open(case_dir / "metrics.json", "w") as f:
                f.write(metrics.model_dump_json(indent=2))
        except Exception:
            pass

        return metrics

    def _load_case_volumes_cached(self, case_id: str):
        if case_id in self._ct_cache:
            return self._ct_cache[case_id]

        case_dir = self._resolve_case_dir(case_id)
        if not case_dir:
            return None, {}

        ct_file = self._find_ct_file(case_dir)
        if not ct_file:
            return None, {}

        ct_data, ct_meta = ImageProcessor.load_image(ct_file)
        masks_raw = self.provider.segment(case_dir)

        masks_dict = {}
        for struct_key in ['liver', 'tumor', 'hepatic_vessels', 'portal_vessels']:
            if masks_raw.get(struct_key) is not None:
                masks_dict[struct_key] = clean_binary_mask(masks_raw[struct_key][0])
            else:
                masks_dict[struct_key] = None

        self._ct_cache[case_id] = (ct_data, masks_dict, ct_meta)
        return ct_data, masks_dict, ct_meta

    def get_volume_info(self, case_id: str) -> Dict[str, int]:
        ct_data, _, _ = self._load_case_volumes_cached(case_id)
        if ct_data is None:
            return {"axial_max": 80, "coronal_max": 160, "sagittal_max": 160}
        nz, ny, nx = ct_data.shape
        return {
            "axial_max": nz,
            "coronal_max": ny,
            "sagittal_max": nx
        }

    def render_case_slice_png(
        self,
        case_id: str,
        plane: str = 'axial',
        slice_idx: int = 40,
        window_center: float = 60.0,
        window_width: float = 150.0,
        show_liver: bool = True,
        show_tumor: bool = True,
        show_hepatic: bool = True,
        show_portal: bool = True
    ) -> bytes:
        ct_data, masks_dict, _ = self._load_case_volumes_cached(case_id)
        if ct_data is None:
            return b""

        return ImageProcessor.render_slice_png(
            ct_data=ct_data,
            masks=masks_dict,
            plane=plane,
            slice_idx=slice_idx,
            window_center=window_center,
            window_width=window_width,
            show_liver=show_liver,
            show_tumor=show_tumor,
            show_hepatic=show_hepatic,
            show_portal=show_portal
        )

    def get_structure_mesh_bytes(self, case_id: str, structure: str) -> Optional[bytes]:
        case_dir = self._resolve_case_dir(case_id)
        if not case_dir: return None

        mesh_dir = case_dir / "meshes"
        mesh_dir.mkdir(exist_ok=True)
        glb_file = mesh_dir / f"{structure}.glb"
        if glb_file.exists():
            return glb_file.read_bytes()

        masks = self.provider.segment(case_dir)
        if structure not in masks or masks[structure] is None:
            return None

        meta = self.get_case_metadata(case_id)
        voxel_spacing = tuple(meta.voxel_spacing_mm) if meta else (1.0, 1.0, 1.0)
        origin = tuple(meta.origin) if meta else (0.0, 0.0, 0.0)

        cleaned_mask = clean_binary_mask(masks[structure][0])
        mesh, _ = MeshGenerator.mask_to_mesh(
            cleaned_mask,
            voxel_spacing=voxel_spacing,
            origin=origin,
            step_size=1 if structure in ['tumor', 'hepatic_vessels', 'portal_vessels'] else 2,
            smooth_iterations=8 if structure == 'liver' else 4
        )
        if mesh is None: return None

        glb_bytes = MeshGenerator.export_mesh_glb(mesh)
        try:
            glb_file.write_bytes(glb_bytes)
        except Exception:
            pass
        return glb_bytes

    def _resolve_case_dir(self, case_id: str) -> Optional[Path]:
        d_cand = DEMO_DIR / case_id
        if d_cand.exists(): return d_cand
        c_cand = CASES_DIR / case_id
        if c_cand.exists(): return c_cand
        for cand in list(DEMO_DIR.iterdir()) + list(CASES_DIR.iterdir()):
            if cand.is_dir() and cand.name.lower() == case_id.lower():
                return cand
        return None

    def _has_ct_image(self, case_dir: Path) -> bool:
        return self._find_ct_file(case_dir) is not None

    def _find_ct_file(self, case_dir: Path) -> Optional[str]:
        for name in ['image', 'ct', 'volume', 'CT']:
            for ext in ['.nii.gz', '.nii', '.nrrd', '.mhd']:
                candidate = case_dir / f"{name}{ext}"
                if candidate.exists(): return str(candidate)
                candidate_dir = case_dir / name
                if candidate_dir.exists(): return str(candidate_dir)
        for file_path in case_dir.rglob('*'):
            fname = file_path.name.lower()
            if ('ct' in fname or 'image' in fname or 'volume' in fname) and not 'mask' in fname and not fname.startswith('.'):
                return str(file_path)
        return None
