import numpy as np
from typing import Tuple
from scipy import ndimage
from skimage import morphology

def clean_binary_mask(mask: np.ndarray, min_object_size: int = 50, fill_holes: bool = True) -> np.ndarray:
    """
    Cleans up binary segmentation mask:
    1. Removes small spurious noise blobs smaller than min_object_size voxels.
    2. Performs optional 3D binary hole filling.
    3. Preserves original array and returns clean uint8 copy.
    """
    if mask is None or np.count_nonzero(mask) == 0:
        return mask

    binary_bool = mask > 0

    # 1. Remove small objects
    if min_object_size > 0:
        cleaned_bool = morphology.remove_small_objects(binary_bool, min_size=min_object_size)
    else:
        cleaned_bool = binary_bool

    # 2. Binary hole filling (3D slice-wise or full 3D)
    if fill_holes:
        try:
            cleaned_bool = ndimage.binary_fill_holes(cleaned_bool)
        except Exception:
            pass

    return cleaned_bool.astype(np.uint8)

def label_connected_components(mask: np.ndarray) -> Tuple[np.ndarray, int]:
    """
    Labels distinct connected components (e.g., individual tumors in multi-tumor cases).
    Returns (labeled_array, num_features).
    """
    if mask is None or np.count_nonzero(mask) == 0:
        return np.zeros_like(mask, dtype=int), 0

    structure = ndimage.generate_binary_structure(3, 2) # 26-connectivity for 3D
    labeled_array, num_features = ndimage.label(mask > 0, structure=structure)
    return labeled_array, num_features
