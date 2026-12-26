# LIVERINTEL — Clinical & Imaging Intelligence Platform

![Status](https://img.shields.io/badge/Status-Research--Grade%20Platform-00D2FF?style=for-the-badge)
![Clinical ML](https://img.shields.io/badge/Clinical%20ML-UCI%20HCC%20Random%20Forest%20(AUC%200.8538)-10B981?style=for-the-badge)
![Imaging](https://img.shields.io/badge/3D%20Imaging-TCIA%20CRLM%20%2F%203D--IRCADb-3B82F6?style=for-the-badge)
![Stack](https://img.shields.io/badge/Stack-FastAPI%20%2B%20React%20%2B%20Three.js-8B5CF6?style=for-the-badge)

---

## 1. Executive Summary

**LIVERINTEL** is a dual-modality clinical and medical-imaging research workstation engineered for liver surgery planning and hepatocellular carcinoma (HCC) prognostic modeling. 

The platform bridges two distinct scientific workflows:
1. **Interactive 3D Anatomical Digital Twin**: High-fidelity volumetric CT ingestion, segmentation mask inspection (liver parenchyma, colorectal liver metastases, hepatic venous drainage, portal venous tree), real-time 3D surface mesh rendering (Three.js/GLB), and quantitative anatomical measurements (parenchyma volume, lesion volumetry, tumor burden %, vascular resection margins).
2. **Clinical HCC Survival Machine Learning**: An end-to-end scikit-learn pipeline trained on the 49-feature UCI HCC Survival dataset (165 records: 132 development, 33 holdout). Features automated missing-value imputation (median/most-frequent), robust scaling, one-hot encoding, and a rigorously validated Random Forest model achieving **0.8014 mean 5-fold CV ROC-AUC** and **0.8538 holdout ROC-AUC**.

> [!IMPORTANT]
> **Scientific Modality Distinction**:
> The clinical HCC model and the 3D CT imaging reconstruction are **complementary research modules in one unified interface**, not a single fused model. The clinical model does not process CT scans, and the 3D reconstruction does not generate the 49 clinical lab values. Furthermore, the CT cases reflect colorectal liver metastases (CRLM), whereas the clinical model addresses hepatocellular carcinoma (HCC).

---

## 2. System Architecture

```
                                  LIVERINTEL PLATFORM
                                           │
         ┌─────────────────────────────────┴─────────────────────────────────┐
         ▼                                                                   ▼
┌─────────────────────────────────┐                         ┌─────────────────────────────────┐
│     MODULE A: 3D CT IMAGING     │                         │   MODULE B: CLINICAL HCC ML     │
├─────────────────────────────────┤                         ├─────────────────────────────────┤
│ • Preoperative CT (DICOM/NIfTI) │                         │ • 49 Clinical & Lab Biomarkers  │
│ • Segmentation Masks            │                         │ • Median/Categorical Imputation │
│ • Marching Cubes 3D GLB Meshes  │                         │ • Robust Scaler + OHE Pipeline  │
│ • Volumetric Calculations (cm³) │                         │ • Random Forest Classifier      │
│ • Surgical Margin Estimation    │                         │ • 1-Year Survival Classification│
└─────────────────────────────────┘                         └─────────────────────────────────┘
         │                                                                   │
         └─────────────────────────────────┬─────────────────────────────────┘
                                           ▼
                    ┌─────────────────────────────────────────┐
                    │      FASTAPI UNIFIED BACKEND (8000)     │
                    │  • /api/health (Readiness & Modules)    │
                    │  • /api/cases  (Patient Digital Twins)  │
                    │  • /api/clinical (Model, Eval, Predict) │
                    └─────────────────────────────────────────┘
                                           │
                                           ▼
                    ┌─────────────────────────────────────────┐
                    │      REACT + THREE.JS FRONTEND (5173)   │
                    │  • Overview Dashboard                   │
                    │  • Imaging Workspace (3D & MPR)         │
                    │  • Clinical Prediction Form             │
                    │  • Model Evaluation Suite               │
                    │  • Research Methods & Governance        │
                    └─────────────────────────────────────────┘
```

---

## 3. Installation & Environment Setup

### Prerequisites
- Python 3.10+ (Python 3.12 recommended)
- Node.js 18+ and npm

### Windows Setup Instructions

1. **Clone or Navigate to the Project Root**:
   ```powershell
   cd c:\Users\Admin\OneDrive\Desktop\mlcbp
   ```

2. **Configure Python Environment & Dependencies**:
   ```powershell
   py -3.12 -m venv .venv
   .\.venv\Scripts\Activate.ps1
   pip install -r requirements.txt
   ```

3. **Install Frontend Dependencies**:
   ```powershell
   cd frontend
   npm install
   cd ..
   ```

---

## 4. Running the Platform

### Terminal 1: Launch FastAPI Backend
```powershell
cd c:\Users\Admin\OneDrive\Desktop\mlcbp
python -m uvicorn backend.main:app --host 127.0.0.1 --port 8000 --reload
```
The interactive API documentation is available at `http://127.0.0.1:8000/docs`.

### Terminal 2: Launch Vite Development Server
```powershell
cd c:\Users\Admin\OneDrive\Desktop\mlcbp\frontend
npm run dev
```
Open your browser at **`http://localhost:5173`**.

---

## 5. Demonstration Workflows

### A. Real-Time Clinical HCC Prediction
1. Navigate to the **Clinical Prediction** tab in the web interface.
2. Click **"Load Example Patient"** (loads held-out patient record #82: 71-year-old male, non-smoker, cirrhosis=0, INR 1.53, AFP 95.0 ng/mL, etc.).
3. Notice the input guard requiring ≥5 observed clinical features.
4. Click **"Run Research Model Inference"**.
5. Observe the live model response:
   - Prediction: `survived_at_1year`
   - Survival score: `0.7844` (78.44%)
   - Death score: `0.2156` (21.56%)
   - Notes on imputed missing fields (e.g. `ferritin`, `direct_bilirubin`).

### B. Model Evaluation & Benchmarking
1. Navigate to the **Model Evaluation** tab.
2. Inspect the **5-Fold Cross-Validation Comparison Table**:
   - Random Forest: Mean ROC-AUC `0.8014` (Selected Candidate)
   - Gradient Boosting: Mean ROC-AUC `0.7712`
   - Logistic Regression: Mean ROC-AUC `0.7681`
   - Support Vector Machine: Mean ROC-AUC `0.7410`
   - Baseline Classifier: Mean ROC-AUC `0.5000`
3. Inspect the **33-Patient Holdout Evaluation**:
   - Holdout ROC-AUC: `0.8538`
   - Holdout Accuracy: `81.82%` (Wilson 95% CI: [65.6%, 91.4%])
   - Confusion Matrix: True Negatives 10, False Positives 3, False Negatives 3, True Positives 17.
4. Review the **Top Feature Importances**:
   - Haemoglobin, Ferritin, Alkaline Phosphatase (ALP), Total Bilirubin, Albumin.

### C. 3D Anatomical Digital Twin & CT Viewing
1. Navigate to the **Imaging Workspace** tab.
2. Select `CRLM-CT-001` or `CRLM-CT-002` from the case browser.
3. Orbit, pan, and zoom the 3D anatomical model (Liver, Tumor, Hepatic Vessels, Portal Vessels).
4. Toggle visibility, opacity, and wireframe for each individual anatomical structure.
5. Review quantitative parenchymal and tumor volumetric measurements.

---

## 6. Automated Testing

Execute both test suites from the project root:

```powershell
# 1. Backend REST API and clinical integration tests (8 tests)
python -m unittest tests/test_backend_integration.py -v

# 2. Standalone ML pipeline and holdout isolation tests (5 tests)
python -m unittest discover -s liver-ml-only/tests -v

# 3. Surgical simulator voxel calculation tests
python -m unittest discover -s backend/tests -v

# 4. Surgical scenario management tests
cd frontend
npm test
```

The main-branch integration and ML suites include 13 tests. The simulator adds separate calculation and scenario-management suites.

---

## 7. Known Limitations & Research Disclaimers

1. **Experimental Prototype**: This software is an academic research platform and is not cleared by FDA, CE, or CDSCO as a medical device. It must not be used for primary diagnosis or clinical treatment planning.
2. **Dataset Size**: The clinical model was trained on 165 total patient records from the UCI HCC database (132 dev / 33 holdout). While cross-validation and holdout validation show strong discriminative ability (ROC-AUC 0.8538), external prospective validation is required prior to clinical deployment.
3. **Missing Value Imputation**: Median and mode imputation were fitted strictly on the development folds. Predictions for patients with many missing values should be interpreted with high caution.
4. **Modality Distinction**: The imaging cohort (CRLM) and clinical cohort (HCC) represent distinct pathology groups.

## 8. Virtual Liver Surgery Simulator

Open **Surgical Simulator** in the workstation navigation. Select one or more connected tumor regions, adjust a proposed margin from 0 through 30 mm, and inspect original anatomy, proposed resection, or remaining liver in the interactive 3D view. Save, rename, compare, and delete scenarios. Plans are stored in browser session storage, scoped to the selected case and tab session.

The estimator expands selected tumor voxels by the proposed Euclidean distance in millimeters using image voxel spacing, clips that region to the liver mask, and counts voxels for estimated resected and remaining volumes. CT images, source masks, and source meshes are not modified. GLB preview surfaces are generated in memory. Cases without liver or tumor segmentation report an unavailable state.

These are research estimates, not clinically validated measurements, medical advice, or surgical recommendations. Vessel-aware planning and arbitrary freehand resection planes are not implemented.

Simulator API routes:

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/cases/{case_id}/surgery` | Tumor regions, voxel spacing, and data availability |
| `POST` | `/api/cases/{case_id}/surgery/simulate` | Estimate resected and remaining liver volumes |
| `GET` | `/api/cases/{case_id}/surgery/mesh` | Transient resection, remaining liver, or selected-tumor GLB |
