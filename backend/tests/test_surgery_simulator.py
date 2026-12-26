import unittest

import numpy as np
from pydantic import ValidationError

from backend.api.surgery import SimulationRequest
from backend.services.surgery_simulator import calculate_resection, connected_tumors


class ResectionCalculationTests(unittest.TestCase):
    def setUp(self):
        self.liver = np.ones((5, 5, 5), dtype=np.uint8)
        self.tumor = np.zeros_like(self.liver)
        self.tumor[2, 2, 2] = 1
        self.spacing = (2.0, 1.0, 1.0)  # 2 mm³ per voxel

    def test_zero_margin_counts_tumor_voxel_and_exact_volumes(self):
        result = calculate_resection(self.liver, self.tumor, self.spacing, [1], 0)
        self.assertEqual(result["resected_volume_cm3"], 0.002)
        self.assertEqual(result["remaining_volume_cm3"], 0.248)
        self.assertEqual(result["remaining_percent"], 99.2)

    def test_margin_expands_in_physical_space_and_clips_to_liver(self):
        liver = np.zeros_like(self.liver)
        liver[2, 2, 1:4] = 1
        result = calculate_resection(liver, self.tumor, self.spacing, [1], 2.0)
        self.assertEqual(int(result["resection_mask"].sum()), 3)
        self.assertEqual(result["remaining_volume_cm3"], 0.0)

    def test_multiple_tumors_are_individually_listed(self):
        tumor = self.tumor.copy()
        tumor[0, 0, 0] = 1
        items = connected_tumors(tumor, self.spacing)
        self.assertEqual(len(items), 2)
        self.assertEqual(items[0].voxel_count, 1)

    def test_invalid_margin_and_missing_anatomy_are_rejected(self):
        with self.assertRaises(ValidationError):
            SimulationRequest(tumor_ids=[1], margin_mm=-0.1)
        with self.assertRaises(ValidationError):
            SimulationRequest(tumor_ids=[1], margin_mm=50.1)
        with self.assertRaises(ValidationError):
            SimulationRequest(tumor_ids=[1], margin_mm=float("nan"))
        with self.assertRaises(ValueError):
            calculate_resection(None, self.tumor, self.spacing, [1], 2)
        with self.assertRaises(ValueError):
            calculate_resection(self.liver, None, self.spacing, [1], 2)
        with self.assertRaises(ValueError):
            calculate_resection(self.liver, self.tumor, self.spacing, [2], 2)


if __name__ == "__main__":
    unittest.main()
