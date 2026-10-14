import numpy as np
from scipy import ndimage
from scipy.spatial.distance import cdist
from typing import Dict, Any, List, Optional, Tuple
from backend.models.digital_twin import (
    AnatomicalMetrics, IndividualTumorMetrics, BoundingBox, Point3D
)
from backend.segmentation.cleanup import label_connected_components

class AnatomicalAnalyzer:
    """
    Computes precise quantitative anatomical measurements from 3D medical volumes & meshes,
    incorporating voxel spacing for accurate physical volume in cm3, tumor burden percentage,
    tumor count, and vessel-tumor distance estimation.
    """

    @staticmethod
    def calculate_volume(
        mask: np.ndarray,
        voxel_spacing: Tuple[float, float, float]
    ) -> Tuple[int, float, float]:
        """
        Calculates voxel count, physical volume in mm3, and physical volume in cm3.
        voxel_spacing is (dx, dy, dz) in mm.
        """
        if mask is None or np.count_nonzero(mask) == 0:
            return 0, 0.0, 0.0

        voxel_count = int(np.count_nonzero(mask))
        voxel_vol_mm3 = float(voxel_spacing[0] * voxel_spacing[1] * voxel_spacing[2])
        vol_mm3 = voxel_count * voxel_vol_mm3
        vol_cm3 = vol_mm3 / 1000.0
        return voxel_count, vol_mm3, vol_cm3

    @staticmethod
    def calculate_centroid_and_bbox(
        mask: np.ndarray,
        voxel_spacing: Tuple[float, float, float],
        origin: Tuple[float, float, float]
    ) -> Tuple[Point3D, BoundingBox]:
        """
        Calculates physical 3D centroid and bounding box from binary mask array (Z, Y, X).
        """
        indices = np.argwhere(mask > 0) # returns [z, y, x]
        if len(indices) == 0:
            return Point3D(x=0, y=0, z=0), BoundingBox(min_x=0, min_y=0, min_z=0, max_x=0, max_y=0, max_z=0)

        # Physical coordinates
        z_coords = indices[:, 0] * voxel_spacing[2] + origin[2]
        y_coords = indices[:, 1] * voxel_spacing[1] + origin[1]
        x_coords = indices[:, 2] * voxel_spacing[0] + origin[0]

        centroid = Point3D(
            x=float(np.mean(x_coords)),
            y=float(np.mean(y_coords)),
            z=float(np.mean(z_coords))
        )

        bbox = BoundingBox(
            min_x=float(np.min(x_coords)),
            min_y=float(np.min(y_coords)),
            min_z=float(np.min(z_coords)),
            max_x=float(np.max(x_coords)),
            max_y=float(np.max(y_coords)),
            max_z=float(np.max(z_coords))
        )

        return centroid, bbox

    @staticmethod
    def compute_all_metrics(
        liver_mask: Optional[np.ndarray],
        tumor_mask: Optional[np.ndarray],
        hepatic_mask: Optional[np.ndarray],
        portal_mask: Optional[np.ndarray],
        voxel_spacing: Tuple[float, float, float],
        origin: Tuple[float, float, float] = (0.0, 0.0, 0.0)
    ) -> AnatomicalMetrics:
        """
        Computes complete anatomical metrics for digital twin dashboard.
        """
        # Liver volume
        _, _, liver_vol_cm3 = AnatomicalAnalyzer.calculate_volume(liver_mask, voxel_spacing)

        # Tumor volume & burden
        _, _, tumor_vol_cm3 = AnatomicalAnalyzer.calculate_volume(tumor_mask, voxel_spacing)
        
        tumor_burden = 0.0
        if liver_vol_cm3 > 0:
            tumor_burden = (tumor_vol_cm3 / liver_vol_cm3) * 100.0

        # Individual tumor identification & analysis
        individual_tumors: List[IndividualTumorMetrics] = []
        tumor_count = 0

        if tumor_mask is not None and np.count_nonzero(tumor_mask) > 0:
            labeled_tumors, num_features = label_connected_components(tumor_mask)
            tumor_count = num_features

            for t_id in range(1, num_features + 1):
                single_t_mask = (labeled_tumors == t_id).astype(np.uint8)
                t_count, _, t_vol_cm3 = AnatomicalAnalyzer.calculate_volume(single_t_mask, voxel_spacing)
                t_centroid, t_bbox = AnatomicalAnalyzer.calculate_centroid_and_bbox(single_t_mask, voxel_spacing, origin)

                # Distance to vessels
                dist_hep = AnatomicalAnalyzer.estimate_surface_distance(single_t_mask, hepatic_mask, voxel_spacing)
                dist_port = AnatomicalAnalyzer.estimate_surface_distance(single_t_mask, portal_mask, voxel_spacing)

                individual_tumors.append(IndividualTumorMetrics(
                    tumor_id=t_id,
                    voxel_count=t_count,
                    volume_cm3=round(t_vol_cm3, 3),
                    centroid=t_centroid,
                    bounding_box=t_bbox,
                    closest_hepatic_distance_mm=round(dist_hep, 2) if dist_hep is not None else None,
                    closest_portal_distance_mm=round(dist_port, 2) if dist_port is not None else None
                ))

        # Vessel volumes
        _, _, hepatic_vol_cm3 = AnatomicalAnalyzer.calculate_volume(hepatic_mask, voxel_spacing)
        _, _, portal_vol_cm3 = AnatomicalAnalyzer.calculate_volume(portal_mask, voxel_spacing)

        # Overall closest vessel distance
        combined_vessel_mask = None
        if hepatic_mask is not None or portal_mask is not None:
            combined = np.zeros_like(liver_mask) if liver_mask is not None else None
            if hepatic_mask is not None:
                combined = np.logical_or(combined, hepatic_mask > 0)
            if portal_mask is not None:
                combined = np.logical_or(combined, portal_mask > 0)
            combined_vessel_mask = combined.astype(np.uint8) if combined is not None else None

        closest_vessel_dist = AnatomicalAnalyzer.estimate_surface_distance(tumor_mask, combined_vessel_mask, voxel_spacing)

        return AnatomicalMetrics(
            liver_volume_cm3=round(liver_vol_cm3, 2),
            tumor_volume_cm3=round(tumor_vol_cm3, 2),
            tumor_burden_percent=round(tumor_burden, 2),
            tumor_count=tumor_count,
            hepatic_vessel_volume_cm3=round(hepatic_vol_cm3, 2),
            portal_vessel_volume_cm3=round(portal_vol_cm3, 2),
            individual_tumors=individual_tumors,
            closest_vessel_distance_mm=round(closest_vessel_dist, 2) if closest_vessel_dist is not None else None,
            disclaimer="Geometric distance estimate — research prototype. Not for clinical diagnosis or surgical execution."
        )

    @staticmethod
    def estimate_surface_distance(
        mask1: Optional[np.ndarray],
        mask2: Optional[np.ndarray],
        voxel_spacing: Tuple[float, float, float],
        max_samples: int = 500
    ) -> Optional[float]:
        """
        Estimates minimum 3D Euclidean distance (in mm) between surface points of two masks.
        Returns distance in mm or None if either mask is empty.
        Labeled: 'Geometric distance estimate — research prototype.'
        """
        if mask1 is None or mask2 is None:
            return None
        if np.count_nonzero(mask1) == 0 or np.count_nonzero(mask2) == 0:
            return None

        # Extract boundary points (erosion difference)
        struct = ndimage.generate_binary_structure(3, 1)
        b1 = np.logical_and(mask1 > 0, np.logical_not(ndimage.binary_erosion(mask1 > 0, structure=struct)))
        b2 = np.logical_and(mask2 > 0, np.logical_not(ndimage.binary_erosion(mask2 > 0, structure=struct)))

        p1 = np.argwhere(b1) # [z, y, x]
        p2 = np.argwhere(b2) # [z, y, x]

        if len(p1) == 0:
            p1 = np.argwhere(mask1 > 0)
        if len(p2) == 0:
            p2 = np.argwhere(mask2 > 0)

        # Subsample points if large to prevent memory overhead
        if len(p1) > max_samples:
            idx1 = np.random.choice(len(p1), max_samples, replace=False)
            p1 = p1[idx1]
        if len(p2) > max_samples:
            idx2 = np.random.choice(len(p2), max_samples, replace=False)
            p2 = p2[idx2]

        # Convert index coordinates to physical mm coordinates (x, y, z)
        p1_mm = np.column_stack([
            p1[:, 2] * voxel_spacing[0],
            p1[:, 1] * voxel_spacing[1],
            p1[:, 0] * voxel_spacing[2]
        ])
        p2_mm = np.column_stack([
            p2[:, 2] * voxel_spacing[0],
            p2[:, 1] * voxel_spacing[1],
            p2[:, 0] * voxel_spacing[2]
        ])

        # Compute pairwise Euclidean distance matrix
        dists = cdist(p1_mm, p2_mm, metric='euclidean')
        min_dist = float(np.min(dists))
        return min_dist
