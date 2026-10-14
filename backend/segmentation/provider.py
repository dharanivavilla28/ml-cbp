from abc import ABC, abstractmethod
import os
from pathlib import Path
from typing import Dict, Any, Optional, Tuple
import numpy as np
from backend.preprocessing.image_processor import ImageProcessor

class SegmentationProvider(ABC):
    """
    Abstract interface for segmentation providers.
    Allows easy insertion of pretrained deep learning models (e.g. nnU-Net, TotalSegmentator)
    or ground-truth dataset masks.
    """
    @abstractmethod
    def segment(self, case_dir: Path) -> Dict[str, Optional[Tuple[np.ndarray, Dict[str, Any]]]]:
        """
        Extracts or computes segmentation masks for a given case directory.
        Returns dictionary mapping structure names ('liver', 'tumor', 'hepatic_vessels', 'portal_vessels')
        to (mask_array, metadata) or None if structure unavailable.
        """
        pass

class GroundTruthSegmentationProvider(SegmentationProvider):
    """
    Segmentation provider that loads ground-truth DICOM/NIfTI masks provided in public datasets
    (TCIA CRLM, 3D-IRCADb-01, Medical Segmentation Decathlon Task03).
    """

    STRUCTURE_KEYS = {
        'liver': ['liver_mask', 'liver', 'LiverMask', 'liver_seg'],
        'tumor': ['tumor_mask', 'tumor', 'tumors', 'TumorMask', 'tumor_seg', 'metastasis'],
        'hepatic_vessels': ['hepatic_vessel_mask', 'hepatic_vessels', 'hepatic_vein', 'HepaticVein'],
        'portal_vessels': ['portal_vessel_mask', 'portal_vessels', 'portal_vein', 'PortalVein']
    }

    def segment(self, case_dir: Path) -> Dict[str, Optional[Any]]:
        case_dir = Path(case_dir)
        results = {
            'liver': None,
            'tumor': None,
            'hepatic_vessels': None,
            'portal_vessels': None
        }

        for struct_name, possible_names in self.STRUCTURE_KEYS.items():
            mask_path = self._find_structure_file(case_dir, possible_names)
            if mask_path and os.path.exists(mask_path):
                try:
                    data, meta = ImageProcessor.load_image(mask_path)
                    # Binarize mask if multi-label or continuous
                    binary_data = (data > 0).astype(np.uint8)
                    results[struct_name] = (binary_data, meta, data) # data is original label array
                except Exception as e:
                    print(f"Warning: Failed loading ground-truth mask {struct_name} from {mask_path}: {e}")

        return results

    def _find_structure_file(self, case_dir: Path, possible_names: list) -> Optional[str]:
        # Search direct directory
        for name in possible_names:
            for ext in ['.nii.gz', '.nii', '.nrrd', '.mhd']:
                candidate = case_dir / f"{name}{ext}"
                if candidate.exists():
                    return str(candidate)
                candidate_sub = case_dir / name
                if candidate_sub.exists():
                    return str(candidate_sub)
        
        # Search all subdirectories if needed
        for file_path in case_dir.rglob('*'):
            fname = file_path.name.lower()
            for name in possible_names:
                if name.lower() in fname and not fname.startswith('.'):
                    return str(file_path)
        return None

class PretrainedSegmentationProvider(SegmentationProvider):
    """
    Hook for future automated deep-learning inference models (e.g., TotalSegmentator / MONAI).
    """
    def __init__(self, model_name: str = "TotalSegmentator-Liver"):
        self.model_name = model_name

    def segment(self, case_dir: Path) -> Dict[str, Optional[Any]]:
        raise NotImplementedError(
            f"Pretrained model '{self.model_name}' inference is reserved for future stage integration. "
            "Phase 1 uses GroundTruthSegmentationProvider for official dataset ground truth."
        )
