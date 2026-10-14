import numpy as np
from skimage import measure
import trimesh
from typing import Dict, Any, Tuple, Optional
from backend.models.digital_twin import BoundingBox, Point3D, StructureMetrics

class MeshGenerator:
    """
    Converts 3D binary anatomical segmentation masks into smooth, accurate 3D surface meshes
    using Marching Cubes, applying physical voxel spacing, origin offset, mesh smoothing,
    and GLB/OBJ/STL export.
    """

    @staticmethod
    def mask_to_mesh(
        mask: np.ndarray,
        voxel_spacing: Tuple[float, float, float] = (1.0, 1.0, 1.0),
        origin: Tuple[float, float, float] = (0.0, 0.0, 0.0),
        step_size: int = 1,
        smooth_iterations: int = 5
    ) -> Tuple[Optional[trimesh.Trimesh], Dict[str, Any]]:
        """
        Converts 3D binary mask array (Z, Y, X) to physical 3D Trimesh.
        """
        if mask is None or np.count_nonzero(mask) == 0:
            return None, {"error": "Empty mask"}

        # Spacing is [dx, dy, dz] corresponding to X, Y, Z
        # mask shape is [Z, Y, X]
        # marching_cubes returns verts in index coordinates (z, y, x)
        try:
            verts, faces, normals, values = measure.marching_cubes(
                mask,
                level=0.5,
                spacing=(voxel_spacing[2], voxel_spacing[1], voxel_spacing[0]), # (dz, dy, dx)
                step_size=step_size
            )
        except Exception as e:
            return None, {"error": f"Marching cubes error: {e}"}

        # Marching cubes output order is (z, y, x).
        # Convert to standard 3D spatial coordinates (x, y, z):
        verts_xyz = np.zeros_like(verts)
        verts_xyz[:, 0] = verts[:, 2] + origin[0] # X
        verts_xyz[:, 1] = verts[:, 1] + origin[1] # Y
        verts_xyz[:, 2] = verts[:, 0] + origin[2] # Z

        # Create trimesh object
        mesh = trimesh.Trimesh(vertices=verts_xyz, faces=faces, validate=True)
        
        # Apply smoothing to reduce staircase artifacts from discrete voxel grids
        if smooth_iterations > 0 and len(mesh.vertices) > 10:
            try:
                trimesh.smoothing.filter_laplacian(mesh, iterations=smooth_iterations)
            except Exception:
                pass

        # Calculate exact bounding box & centroid
        min_bounds = mesh.bounds[0]
        max_bounds = mesh.bounds[1]

        metadata = {
            "num_vertices": len(mesh.vertices),
            "num_faces": len(mesh.faces),
            "centroid": {"x": float(mesh.centroid[0]), "y": float(mesh.centroid[1]), "z": float(mesh.centroid[2])},
            "bounding_box": {
                "min_x": float(min_bounds[0]), "min_y": float(min_bounds[1]), "min_z": float(min_bounds[2]),
                "max_x": float(max_bounds[0]), "max_y": float(max_bounds[1]), "max_z": float(max_bounds[2])
            }
        }

        return mesh, metadata

    @staticmethod
    def export_mesh_glb(mesh: trimesh.Trimesh) -> bytes:
        """
        Exports trimesh to binary GLB format for fast Three.js rendering.
        """
        if mesh is None:
            return b""
        return mesh.export(file_type='glb')

    @staticmethod
    def export_mesh_obj(mesh: trimesh.Trimesh) -> str:
        """
        Exports trimesh to OBJ text format.
        """
        if mesh is None:
            return ""
        return mesh.export(file_type='obj')
