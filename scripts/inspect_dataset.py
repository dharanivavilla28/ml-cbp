import sys
from pathlib import Path

# Add project root to path
ROOT_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT_DIR))

from backend.services.dataset_manager import DatasetManager

def inspect_dataset():
    manager = DatasetManager()
    cases = manager.discover_cases()

    num_cases = len(cases)
    num_ct = sum(1 for c in cases if c.has_ct)
    num_liver = sum(1 for c in cases if c.has_liver)
    num_tumor = sum(1 for c in cases if c.has_tumor)
    num_hepatic = sum(1 for c in cases if c.has_hepatic_vessels)
    num_portal = sum(1 for c in cases if c.has_portal_vessels)

    print("=" * 60)
    print(" PATIENT-SPECIFIC DIGITAL TWIN - DATASET INSPECTOR")
    print("=" * 60)
    print(f"Dataset Source:         TCIA CRLM / 3D-IRCADb-01 / Demo")
    print(f"Cases discovered:       {num_cases}")
    print(f"CT available:           {num_ct}")
    print(f"Liver masks:            {num_liver}")
    print(f"Tumor masks:            {num_tumor}")
    print(f"Hepatic vessel masks:   {num_hepatic}")
    print(f"Portal vessel masks:    {num_portal}")
    print("-" * 60)
    print("Discovered Case Summaries:")
    for c in cases:
        tag = "[DEMO]" if c.is_demo else "[REAL]"
        print(f"  - {tag} {c.case_id}: CT={c.has_ct}, Liver={c.has_liver}, Tumor={c.has_tumor}, HepaticVessels={c.has_hepatic_vessels}, PortalVessels={c.has_portal_vessels}")
    print("=" * 60)

if __name__ == "__main__":
    inspect_dataset()
