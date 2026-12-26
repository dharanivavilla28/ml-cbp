"""Voxel-based, non-destructive liver resection planning calculations."""

from dataclasses import dataclass
import math
from typing import Dict, List, Optional, Tuple

import numpy as np
from scipy import ndimage


@dataclass
class TumorRegion:
    tumor_id: int
    voxel_count: int
    volume_cm3: float
    centroid_mm: Dict[str, float]


def connected_tumors(
    tumor_mask: np.ndarray,
    spacing_xyz: Tuple[float, float, float],
    origin_xyz: Tuple[float, float, float] = (0.0, 0.0, 0.0),
) -> List[TumorRegion]:
    if tumor_mask is None or tumor_mask.ndim != 3:
        return []
    labels, count = ndimage.label(tumor_mask > 0, structure=np.ones((3, 3, 3), dtype=np.uint8))
    voxel_cm3 = float(np.prod(spacing_xyz)) / 1000.0
    tumors = []
    for tumor_id in range(1, count + 1):
        coords = np.argwhere(labels == tumor_id)
        if not len(coords):
            continue
        z, y, x = coords.mean(axis=0)
        tumors.append(TumorRegion(
            tumor_id=tumor_id,
            voxel_count=int(len(coords)),
            volume_cm3=float(len(coords) * voxel_cm3),
            centroid_mm={
                "x": float(x * spacing_xyz[0] + origin_xyz[0]),
                "y": float(y * spacing_xyz[1] + origin_xyz[1]),
                "z": float(z * spacing_xyz[2] + origin_xyz[2]),
            },
        ))
    return tumors


def calculate_resection(
    liver_mask: Optional[np.ndarray],
    tumor_mask: Optional[np.ndarray],
    spacing_xyz: Tuple[float, float, float],
    tumor_ids: List[int],
    margin_mm: float,
) -> Dict[str, object]:
    """Expand selected tumor voxels by a physical distance and clip to liver.

    Array axes are (z, y, x), while metadata spacing is (x, y, z), so EDT
    sampling is reversed. Volumes count original binary voxels and their
    physical voxel size; no smoothing or surface-mesh volume is involved.
    """
    if len(spacing_xyz) != 3 or any(not math.isfinite(float(v)) or float(v) <= 0 for v in spacing_xyz):
        raise ValueError("Voxel spacing must contain three positive finite values.")
    if not math.isfinite(float(margin_mm)) or margin_mm < 0 or margin_mm > 50:
        raise ValueError("Resection margin must be between 0 and 50 mm.")
    if liver_mask is None or liver_mask.ndim != 3 or not np.any(liver_mask):
        raise ValueError("Liver segmentation is unavailable or empty.")
    if tumor_mask is None or tumor_mask.ndim != 3 or not np.any(tumor_mask):
        raise ValueError("Tumor segmentation is unavailable or empty.")
    if liver_mask.shape != tumor_mask.shape:
        raise ValueError("Liver and tumor segmentations have different dimensions.")
    if not tumor_ids:
        raise ValueError("Select at least one tumor.")

    labels, count = ndimage.label(tumor_mask > 0, structure=np.ones((3, 3, 3), dtype=np.uint8))
    if any(tid < 1 or tid > count for tid in tumor_ids):
        raise ValueError("One or more selected tumors are unavailable.")
    selected = np.isin(labels, tumor_ids)
    # Distance is in millimeters. The selected lesion itself is included at a zero margin.
    distance_mm = ndimage.distance_transform_edt(~selected, sampling=tuple(reversed(spacing_xyz)))
    resection = (distance_mm <= margin_mm) & (liver_mask > 0)

    voxel_cm3 = float(np.prod(spacing_xyz)) / 1000.0
    liver_voxels = int(np.count_nonzero(liver_mask))
    resection_voxels = int(np.count_nonzero(resection))
    remaining_voxels = liver_voxels - resection_voxels
    liver_volume = liver_voxels * voxel_cm3
    resected_volume = resection_voxels * voxel_cm3
    remaining_volume = remaining_voxels * voxel_cm3
    return {
        "liver_volume_cm3": liver_volume,
        "selected_tumor_ids": sorted(set(tumor_ids)),
        "margin_mm": float(margin_mm),
        "resected_volume_cm3": resected_volume,
        "remaining_volume_cm3": remaining_volume,
        "remaining_percent": (remaining_volume / liver_volume * 100.0) if liver_volume else 0.0,
        "liver_mask": np.asarray(liver_mask > 0),
        "resection_mask": resection,
        "remaining_mask": (liver_mask > 0) & ~resection,
    }
