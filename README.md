# Patient-Specific Digital Twin for Personalized Liver Surgery — Phase 1

![Phase 1 Anatomical Digital Twin](https://img.shields.io/badge/Stage-Phase%201%20Anatomical%20Twin-00D2FF?style=for-the-badge)
![Medical Dataset](https://img.shields.io/badge/Dataset-TCIA%20CRLM%20%2F%203D--IRCADb-3B82F6?style=for-the-badge)
![Backend](https://img.shields.io/badge/Backend-FastAPI%20%2B%20SimpleITK-10B981?style=for-the-badge)
![Frontend](https://img.shields.io/badge/Frontend-React%20%2B%20Three.js-8B5CF6?style=for-the-badge)

---

## 1. Project Purpose
This project is **Phase 1** of a three-stage medical imaging research system: **Patient-Specific Digital Twin for Personalized Liver Surgery**.

Phase 1 transforms patient CT scans and segmentation masks into an interactive, patient-specific 3D anatomical digital twin. It computes quantitative anatomical measurements (parenchyme volume, tumor lesion volumes, tumor burden %, vessel volumes, and proximity estimates) and renders a high-fidelity 3D interactive web workspace.

---

## 2. Phase 1 System Architecture & Pipeline

```
CT Scan (DICOM / NIfTI)
       ↓
Dataset Manager & Ingestion (TCIA CRLM / 3D-IRCADb-01)
       ↓
Medical Image Preprocessing (Spacing extraction, orientation, HU windowing)
       ↓
Segmentation Abstraction (GroundTruthSegmentationProvider)
       ↓
Mask Cleanup & Validation (Connected components, hole filling)
       ↓
3D Surface Mesh Reconstruction (Marching Cubes + Trimesh GLB generation)
       ↓
Quantitative Anatomical Measurement (Volume cm³, Tumor Burden %, Vessel Margin)
       ↓
FastAPI Backend Services & REST Endpoints
       ↓
Interactive Three.js / React Web Workstation
```

---

## 3. Key Anatomical Structures Supported
- **Liver Parenchyme**: Semi-transparent red organ envelope.
- **Tumor Nodules**: High-contrast, opaque yellow/orange/red metastatic lesions.
- **Hepatic Vessels**: Translucent deep blue venous drainage tree.
- **Portal Vessels**: Translucent purple inflow venous tree.

---

## 4. Dataset Integration & Primary Source

### Primary Dataset — TCIA Colorectal Liver Metastases (CRLM)
- **Source**: [The Cancer Imaging Archive (TCIA) CRLM Collection](https://www.cancerimagingarchive.net/collection/colorectal-liver-metastases/)
- **API Base**: `https://services.cancerimagingarchive.net/nbia-api/services/v1/`
- **Collection**: `Colorectal-Liver-Metastases` (~197 patient records)
- **Contents**: Preoperative CT, DICOM segmentation objects for liver, tumor, hepatic vein, portal vein, and liver remnant.

### Automated Setup & Demo Fallback
- `scripts/setup_dataset.py` queries the TCIA NBIA API and generates high-fidelity local 3D synthetic CT and mask cases (`CRLM-CT-001` and `CRLM-CT-002`) in `data/demo_case/` so that the application is **100% operational immediately out-of-the-box** for faculty demonstrations without requiring manual downloads.
- To download the full 197 DICOM cases, run TCIA NBIA Data Retriever with the manifest file from the TCIA portal and place patient directories into `data/cases/`.

---

## 5. Installation & Quickstart

### Prerequisites
- Python 3.10+
- Node.js 18+ and npm

### Step 1: Install Python Dependencies
```bash
pip install -r requirements.txt
```

### Step 2: Initialize Dataset & Demo Data
```bash
python scripts/setup_dataset.py
python scripts/inspect_dataset.py
```

### Step 3: Start FastAPI Backend
```bash
python backend/main.py
```
*Backend API will run at `http://localhost:8000` (API docs at `http://localhost:8000/docs`).*

### Step 4: Start React Frontend
```bash
cd frontend
npm install
npm run dev
```
*Frontend workstation will open at `http://localhost:3000`.*

---

## 6. REST API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/health` | System health check and status |
| `GET` | `/api/cases` | List all discovered patient cases |
| `GET` | `/api/cases/{case_id}` | Complete Digital Twin model & mesh links |
| `GET` | `/api/cases/{case_id}/metrics` | Quantitative anatomical metrics |
| `GET` | `/api/cases/{case_id}/mesh/{structure}` | Binary GLB 3D surface mesh stream |
| `POST` | `/api/cases/{case_id}/reconstruct` | Trigger dynamic 3D marching cubes surface reconstruction |
| `GET` | `/api/cases/{case_id}/surgery` | Tumor components, segmentation availability, and voxel spacing for planning |
| `POST` | `/api/cases/{case_id}/surgery/simulate` | Estimate the resection and remaining liver volumes for selected tumor IDs and margin |
| `GET` | `/api/cases/{case_id}/surgery/mesh` | Transient GLB overlay for resection, remaining liver, or selected tumors |

## Virtual Liver Surgery Simulator

Open **Surgical Simulator** in the workstation tabs. Select one or more connected tumor regions, set a proposed margin from 0 to 30 mm, and inspect the original anatomy, proposed resection, or remaining liver in the 3D view. Save, rename, compare, and delete scenario rows; scenarios are stored in browser session storage, scoped to the selected case and tab session.

The estimator expands the selected tumor voxels by the proposed Euclidean distance in millimeters, using the image voxel spacing, clips the region to the liver mask, and calculates volumes by counting voxels. The CT, source masks, and saved source meshes are not changed. GLB previews are generated in memory and are not saved to the case directory. If required masks are missing, the simulator reports that the case cannot be simulated.

These values are research estimates only. They are not clinically validated measurements, medical advice, or surgical recommendations. Vessel-aware planning and arbitrary freehand resection planes are not implemented.

### Run the application

From the repository root, start the API and built frontend:

```powershell
.\.venv\Scripts\python.exe -m uvicorn backend.main:app --host 127.0.0.1 --port 8000
```

Open `http://localhost:8000`. For frontend development, use a second terminal:

```powershell
cd frontend
npm install
npm run dev
```

The Vite development server runs at `http://localhost:3000` and proxies API requests to port 8000.

---

## 7. Formulae & Quantitative Metrics

$$\text{Physical Volume (cm}^3\text{)} = \frac{N_{\text{voxels}} \times (dx \times dy \times dz)}{1000}$$

$$\text{Tumor Burden (\%)} = 100 \times \frac{\text{Total Tumor Volume (cm}^3\text{)}}{\text{Total Liver Volume (cm}^3\text{)}}$$

- **Closest Vessel Margin**: Minimum 3D Euclidean distance ($mm$) between tumor surface boundary voxels and vessel surface voxels.

---

## 8. Faculty Demonstration Workflow
1. Launch backend (`python backend/main.py`) and frontend (`npm run dev`).
2. Select **Case CRLM-CT-001 (Demo)** or **Case CRLM-CT-002 (Demo)** from the dropdown.
3. Observe the quantitative metrics cards: Total Liver Volume, Tumor Volume, Tumor Burden %, Tumor Count, Vessel Volumes.
4. Interact with the 3D Digital Twin Viewport:
   - Rotate, zoom, pan using Orbit Controls.
   - Click preset view buttons: Anterior, Posterior, Superior, Left.
   - Click on any 3D structure in the scene to bring up the **Structure Inspection Panel**.
5. Toggle visibility, adjust opacity sliders, and toggle wireframe mesh mode in the Anatomical Structures side drawer.
6. Click **Reconstruct 3D Twin** to demonstrate dynamic backend 3D Marching Cubes mesh generation.

---

## 9. Scientific & Clinical Disclaimer
> **IMPORTANT SCIENTIFIC NOTICE**: This Phase 1 system is a **research prototype** for patient-specific anatomical digital-twin construction.
> It is **not** intended for clinical diagnosis, autonomous surgical execution, or clinically validated surgical margin determination without regulatory approval.
