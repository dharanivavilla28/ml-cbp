import os
import io
import glob
import numpy as np
from pathlib import Path
from typing import Tuple, Dict, Any, Optional
from PIL import Image

try:
    import SimpleITK as sitk
    HAS_SITK = True
except ImportError:
    HAS_SITK = False

import nibabel as nib
import pydicom

class ImageProcessor:
    """
    Handles medical image loading, spacing extraction, orientation validation,
    intensity normalization, volume resampling, and 2D multi-planar CT + overlay rendering.
    """

    @staticmethod
    def load_image(path: str) -> Tuple[np.ndarray, Dict[str, Any]]:
        path = str(path)
        if os.path.isdir(path) or path.endswith('.dcm'):
            return ImageProcessor._load_dicom(path)
        elif path.endswith('.nii') or path.endswith('.nii.gz') or path.endswith('.mhd') or path.endswith('.nrrd'):
            return ImageProcessor._load_nifti_or_sitk(path)
        else:
            raise ValueError(f"Unsupported medical image format at {path}")

    @staticmethod
    def _load_sitk_file(file_path: str) -> Tuple[np.ndarray, Dict[str, Any]]:
        img = sitk.ReadImage(file_path)
        data = sitk.GetArrayFromImage(img) # z, y, x
        spacing = list(img.GetSpacing()) # x, y, z
        origin = list(img.GetOrigin())
        direction = list(img.GetDirection())
        
        meta = {
            "spacing": spacing,
            "origin": origin,
            "direction": direction,
            "shape": list(data.shape), # [Z, Y, X]
            "dimensions_px": [int(data.shape[2]), int(data.shape[1]), int(data.shape[0])],
            "format": "SimpleITK"
        }
        return data, meta

    @staticmethod
    def _load_nifti_or_sitk(file_path: str) -> Tuple[np.ndarray, Dict[str, Any]]:
        if HAS_SITK:
            try:
                return ImageProcessor._load_sitk_file(file_path)
            except Exception:
                pass
        
        nifti = nib.load(file_path)
        data = nifti.get_fdata()
        if data.ndim == 3:
            data = np.transpose(data, (2, 1, 0)) # convert to (Z, Y, X)
        
        header = nifti.header
        zooms = header.get_zooms()
        spacing = [float(zooms[0]), float(zooms[1]), float(zooms[2])] if len(zooms) >= 3 else [1.0, 1.0, 1.0]
        affine = nifti.affine
        origin = [float(affine[0, 3]), float(affine[1, 3]), float(affine[2, 3])]
        
        meta = {
            "spacing": spacing,
            "origin": origin,
            "direction": [1.0, 0.0, 0.0, 0.0, 1.0, 0.0, 0.0, 0.0, 1.0],
            "shape": list(data.shape),
            "dimensions_px": [int(data.shape[2]), int(data.shape[1]), int(data.shape[0])],
            "format": "NIfTI"
        }
        return data, meta

    @staticmethod
    def _load_dicom(dir_or_file: str) -> Tuple[np.ndarray, Dict[str, Any]]:
        if HAS_SITK:
            try:
                if os.path.isdir(dir_or_file):
                    reader = sitk.ImageSeriesReader()
                    dicom_names = reader.GetGDCMSeriesFileNames(dir_or_file)
                    reader.SetFileNames(dicom_names)
                    img = reader.Execute()
                else:
                    img = sitk.ReadImage(dir_or_file)
                data = sitk.GetArrayFromImage(img)
                spacing = list(img.GetSpacing())
                origin = list(img.GetOrigin())
                direction = list(img.GetDirection())
                meta = {
                    "spacing": spacing,
                    "origin": origin,
                    "direction": direction,
                    "shape": list(data.shape),
                    "dimensions_px": [int(data.shape[2]), int(data.shape[1]), int(data.shape[0])],
                    "format": "DICOM"
                }
                return data, meta
            except Exception:
                pass
        
        if os.path.isdir(dir_or_file):
            dcm_files = glob.glob(os.path.join(dir_or_file, "*.dcm"))
            if not dcm_files:
                dcm_files = glob.glob(os.path.join(dir_or_file, "*"))
            slices = [pydicom.dcmread(f) for f in dcm_files if os.path.isfile(f)]
            slices.sort(key=lambda x: float(x.ImagePositionPatient[2]) if hasattr(x, 'ImagePositionPatient') else 0)
            data = np.stack([s.pixel_array for s in slices])
            first_slice = slices[0]
            pixel_spacing = getattr(first_slice, 'PixelSpacing', [1.0, 1.0])
            slice_thickness = getattr(first_slice, 'SliceThickness', 1.0)
            spacing = [float(pixel_spacing[0]), float(pixel_spacing[1]), float(slice_thickness)]
            origin = [float(x) for x in getattr(first_slice, 'ImagePositionPatient', [0.0, 0.0, 0.0])]
            meta = {
                "spacing": spacing,
                "origin": origin,
                "direction": [1.0, 0.0, 0.0, 0.0, 1.0, 0.0, 0.0, 0.0, 1.0],
                "shape": list(data.shape),
                "dimensions_px": [int(data.shape[2]), int(data.shape[1]), int(data.shape[0])],
                "format": "DICOM"
            }
            return data, meta
        else:
            slice_dcm = pydicom.dcmread(dir_or_file)
            data = slice_dcm.pixel_array[np.newaxis, ...]
            meta = {
                "spacing": [1.0, 1.0, 1.0],
                "origin": [0.0, 0.0, 0.0],
                "direction": [1.0, 0.0, 0.0, 0.0, 1.0, 0.0, 0.0, 0.0, 1.0],
                "shape": list(data.shape),
                "dimensions_px": [int(data.shape[2]), int(data.shape[1]), int(data.shape[0])],
                "format": "DICOM"
            }
            return data, meta

    @staticmethod
    def validate_alignment(ct_meta: Dict[str, Any], mask_meta: Dict[str, Any]) -> Tuple[bool, str]:
        ct_shape = ct_meta.get("shape")
        mask_shape = mask_meta.get("shape")
        if ct_shape != mask_shape:
            return False, f"Shape mismatch: CT is {ct_shape}, Mask is {mask_shape}"
        ct_sp = np.array(ct_meta.get("spacing", [1,1,1]))
        mask_sp = np.array(mask_meta.get("spacing", [1,1,1]))
        if not np.allclose(ct_sp, mask_sp, atol=1e-2):
            return False, f"Spacing mismatch: CT spacing is {ct_sp}, Mask spacing is {mask_sp}"
        return True, "Alignment valid"

    @staticmethod
    def normalize_ct(ct_array: np.ndarray, window_center: float = 60.0, window_width: float = 150.0) -> np.ndarray:
        min_hu = window_center - (window_width / 2.0)
        max_hu = window_center + (window_width / 2.0)
        clipped = np.clip(ct_array, min_hu, max_hu)
        normalized = (clipped - min_hu) / (max_hu - min_hu + 1e-6)
        return (normalized * 255.0).astype(np.uint8)

    @staticmethod
    def render_slice_png(
        ct_data: np.ndarray, # (Z, Y, X)
        masks: Dict[str, Optional[np.ndarray]],
        plane: str = 'axial',
        slice_idx: int = 0,
        window_center: float = 60.0,
        window_width: float = 150.0,
        show_liver: bool = True,
        show_tumor: bool = True,
        show_hepatic: bool = True,
        show_portal: bool = True
    ) -> bytes:
        """
        Renders a 2D CT slice in Axial (Z), Coronal (Y), or Sagittal (X) plane
        with optional semi-transparent segmentation overlays. Returns PNG bytes.
        """
        nz, ny, nx = ct_data.shape

        # Extract 2D Slice array along requested plane
        if plane == 'axial':
            slice_idx = int(np.clip(slice_idx, 0, nz - 1))
            ct_slice = ct_data[slice_idx, :, :] # (Y, X)
            extract_mask_slice = lambda m: m[slice_idx, :, :]
        elif plane == 'coronal':
            slice_idx = int(np.clip(slice_idx, 0, ny - 1))
            ct_slice = ct_data[:, slice_idx, :] # (Z, X)
            ct_slice = np.flipud(ct_slice) # Orient Z vertically
            extract_mask_slice = lambda m: np.flipud(m[:, slice_idx, :])
        elif plane == 'sagittal':
            slice_idx = int(np.clip(slice_idx, 0, nx - 1))
            ct_slice = ct_data[:, :, slice_idx] # (Z, Y)
            ct_slice = np.flipud(ct_slice)
            extract_mask_slice = lambda m: np.flipud(m[:, :, slice_idx])
        else:
            raise ValueError(f"Invalid plane '{plane}'")

        # 1. Grayscale CT image
        ct_normalized = ImageProcessor.normalize_ct(ct_slice, window_center, window_width)
        rgb_slice = np.stack([ct_normalized, ct_normalized, ct_normalized], axis=-1).astype(np.float32)

        # 2. Apply semi-transparent color overlays
        overlay_colors = {
            'liver': (239, 68, 68, 0.35) if show_liver else None,
            'tumor': (255, 90, 95, 0.85) if show_tumor else None,
            'hepatic_vessels': (59, 130, 246, 0.75) if show_hepatic else None,
            'portal_vessels': (168, 85, 247, 0.75) if show_portal else None
        }

        for struct_key, color_rgba in overlay_colors.items():
            if color_rgba is None: continue
            mask = masks.get(struct_key)
            if mask is None: continue

            mask_2d = extract_mask_slice(mask) > 0
            if not np.any(mask_2d): continue

            r_c, g_c, b_c, alpha = color_rgba
            rgb_slice[mask_2d, 0] = (1 - alpha) * rgb_slice[mask_2d, 0] + alpha * r_c
            rgb_slice[mask_2d, 1] = (1 - alpha) * rgb_slice[mask_2d, 1] + alpha * g_c
            rgb_slice[mask_2d, 2] = (1 - alpha) * rgb_slice[mask_2d, 2] + alpha * b_c

        rgb_slice = np.clip(rgb_slice, 0, 255).astype(np.uint8)

        # Convert to PNG image bytes
        img = Image.fromarray(rgb_slice)
        buf = io.BytesIO()
        img.save(buf, format='PNG')
        return buf.getvalue()
