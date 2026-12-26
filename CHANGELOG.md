# LIVERINTEL — System Changelog

All notable changes, refactorings, and module integrations implemented across the platform.

---

## [Version 2.0.0] — Clinical ML & Medical Imaging Unification

### 1. Architectural Upgrades
- **Unified Fast-API Application Core** (`backend/main.py`):
  - Upgraded service version to `2.0.0`.
  - Added dynamic health check endpoint (`/api/health`) reporting modular readiness across both CT imaging and clinical ML modules.
  - Registered dedicated clinical prediction router (`/api/clinical/*`).
  - Strict preservation of existing 3D digital twin endpoints (`/api/cases/*`) and legacy radiomics endpoints (`/api/survival/*`).

### 2. Clinical Prediction Service & Pipeline Integration
- **Service Layer** (`backend/services/clinical_prediction_service.py`):
  - Created persistent service loading `liver-ml-only/models/selected_model.joblib` (Random Forest pipeline, 500 estimators).
  - Encapsulated feature schemas (`data/feature_schema.csv`), cross-validation benchmarks (`results/cv_comparison.csv`), and holdout predictions (`results/holdout_predictions.csv`).
  - Added singleton loading pattern so models are instantiated once at startup rather than per request.
- **REST Controller** (`backend/api/clinical_prediction.py`):
  - `GET /api/clinical/model-info`: Returns model name, training metadata, fold counts, and baseline parameters.
  - `GET /api/clinical/schema`: Exposes 49 feature definitions, valid value constraints, types, and descriptions.
  - `GET /api/clinical/evaluation`: Returns 5-fold CV comparisons, holdout confusion matrix, and feature importances.
  - `GET /api/clinical/example-patient`: Returns real held-out patient record (#82) for live reproducible demonstrations.
  - `POST /api/clinical/predict`: Accepts raw 49-biomarker JSON payload, enforces schema validation, verifies ≥5 observed inputs, and calls real scikit-learn inference.

### 3. Frontend UI / UX Overhaul
- **Modular Tab Navigation** (`frontend/src/App.jsx`, `frontend/src/components/Navbar.jsx`):
  - Replaced crowded single-screen layout with an application shell supporting 5 focused views:
    1. **Overview** (`frontend/src/components/Overview.jsx`): System readiness, dual-modality workflow summary, and quick launch links.
    2. **Imaging Workspace** (`frontend/src/components/ImagingWorkspace.jsx`): Preserves and isolates the 3D anatomical digital twin (Three.js), CT slice browser, and volumetric margin metrics.
    3. **Clinical Prediction** (`frontend/src/components/ClinicalPrediction.jsx`): Clean, categorized 49-feature entry form, prefill example button, validation feedback, and live risk gauge.
    4. **Model Evaluation** (`frontend/src/components/ModelEvaluation.jsx`): Interactive cross-validation table, holdout confusion matrix, and top feature importance visualization.
    5. **Research Methods** (`frontend/src/components/ResearchMethods.jsx`): Comprehensive documentation of dataset sources, split isolation, and clinical disclaimers.
- **Client Service Layer** (`frontend/src/services/api.js`):
  - Added dedicated fetch functions for all clinical endpoints with structured JSON error propagation.

### 4. Code Quality & Automated Testing
- **Backend Integration Tests** (`tests/test_backend_integration.py`):
  - Implemented 8 integration tests verifying health checks, schema integrity, evaluation artifact loading, example patient retrieval, valid prediction responses, and bad input rejections. All 8 passed.
- **Standalone Workflow Tests** (`liver-ml-only/tests/test_workflow.py`):
  - Resolved `sys.path` dependency to enable direct execution from anywhere. All 5 test cases (leakage prevention, holdout isolation, deterministic reproducibility) passed.
- **Dependency Management** (`requirements.txt`):
  - Appended `scikit-learn>=1.4.0`, `joblib>=1.3.0`, and `pandas>=2.0.0` to ensure reproducibility across clean environments.
