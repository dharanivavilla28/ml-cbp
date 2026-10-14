from typing import List, Dict, Optional, Any
from pydantic import BaseModel, Field

class BoundingBox(BaseModel):
    min_x: float
    min_y: float
    min_z: float
    max_x: float
    max_y: float
    max_z: float

class Point3D(BaseModel):
    x: float
    y: float
    z: float

class StructureMetrics(BaseModel):
    structure_name: str
    voxel_count: int
    volume_mm3: float
    volume_cm3: float
    centroid: Point3D
    bounding_box: BoundingBox
    closest_vessel_distance_mm: Optional[float] = None
    distance_note: Optional[str] = "Geometric distance estimate — research prototype."

class IndividualTumorMetrics(BaseModel):
    tumor_id: int
    voxel_count: int
    volume_cm3: float
    centroid: Point3D
    bounding_box: BoundingBox
    closest_hepatic_distance_mm: Optional[float] = None
    closest_portal_distance_mm: Optional[float] = None

class AnatomicalMetrics(BaseModel):
    liver_volume_cm3: float = 0.0
    tumor_volume_cm3: float = 0.0
    tumor_burden_percent: float = 0.0
    tumor_count: int = 0
    hepatic_vessel_volume_cm3: float = 0.0
    portal_vessel_volume_cm3: float = 0.0
    individual_tumors: List[IndividualTumorMetrics] = Field(default_factory=list)
    closest_vessel_distance_mm: Optional[float] = None
    disclaimer: str = "Geometric distance estimate — research prototype. Not for clinical diagnosis or surgical execution."

class CaseMetadata(BaseModel):
    case_id: str
    dataset_source: str = "TCIA Colorectal Liver Metastases (CRLM)"
    dataset_url: str = "https://www.cancerimagingarchive.net/collection/colorectal-liver-metastases/"
    voxel_spacing_mm: List[float] = Field(default_factory=lambda: [1.0, 1.0, 1.0])
    dimensions_px: List[int] = Field(default_factory=lambda: [512, 512, 100])
    origin: List[float] = Field(default_factory=lambda: [0.0, 0.0, 0.0])
    direction: List[float] = Field(default_factory=lambda: [1.0, 0.0, 0.0, 0.0, 1.0, 0.0, 0.0, 0.0, 1.0])
    has_ct: bool = True
    has_liver: bool = True
    has_tumor: bool = True
    has_hepatic_vessels: bool = True
    has_portal_vessels: bool = True
    has_liver_remnant: bool = False
    is_demo: bool = False
    provenance_tag: str = "REAL PUBLIC DATA"

class DigitalTwinSchema(BaseModel):
    patient_id: str
    case_id: str
    metadata: CaseMetadata
    metrics: AnatomicalMetrics
    structures_available: List[str]
    mesh_urls: Dict[str, str]
    created_at: str

class CaseSummary(BaseModel):
    case_id: str
    dataset_source: str = "TCIA Colorectal Liver Metastases (CRLM)"
    has_ct: bool = True
    has_liver: bool = True
    has_tumor: bool = True
    has_hepatic_vessels: bool = True
    has_portal_vessels: bool = True
    is_demo: bool = False
    provenance_tag: str = "REAL PUBLIC DATA"
    liver_volume_cm3: float = 0.0
    tumor_volume_cm3: float = 0.0
    tumor_burden_percent: float = 0.0
    tumor_count: int = 0
    thumbnail_url: str = ""
