# LIVERINTEL — Faculty Demonstration & Defense Guide

**Project Title**: LIVERINTEL: Clinical & Medical Imaging Intelligence Platform for Liver Cancer Analysis and Surgical Planning  
**Target Audience**: Academic Reviewers, Project Evaluation Committee, Biomedical Engineering & CS Faculty  

---

## 1. Problem Statement & Motivation

Liver resections and interventions for hepatic malignancies (hepatocellular carcinoma and colorectal metastases) present significant clinical challenges:
1. **Complex Anatomical Variations**: The liver possesses an intricate dual-vascular network (hepatic arterial/portal venous inflow and hepatic venous outflow). Surgical resections require high-precision anatomical mapping to prevent post-hepatectomy liver failure (PHLF) and ensure negative resection margins (R0).
2. **Prognostic Uncertainty in HCC**: Hepatocellular Carcinoma is characterized by complex interactions between underlying liver cirrhosis, hepatic functional reserve, and tumor biology. Clinicians rely on subjective staging scores (Child-Pugh, BCLC) that do not leverage multivariate machine learning over comprehensive clinical and laboratory panels.
3. **Fragmented Computational Tools**: Existing research platforms typically isolate radiologic 3D surface reconstruction from prognostic clinical modeling, forcing clinicians to consult disjointed systems.

---

## 2. Project Objectives

- **Objective 1 (3D Anatomical Digital Twin)**: Ingest patient-specific volumetric CT scans and segmentation masks, compute quantitative parenchymal and tumor volumetrics, calculate tumor burden %, estimate vascular distances, and render an interactive Three.js 3D workstation.
- **Objective 2 (Clinical Prognostic Modeling)**: Develop and rigorously validate a machine-learning pipeline on 49 clinical and biochemical biomarkers to predict one-year post-diagnosis survival in HCC patients.
- **Objective 3 (Methodological Rigor & Transparency)**: Eliminate data leakage through strict 80/20 train/holdout split isolation, internal 5-fold cross-validation with fold-isolated imputers/scalers, and honest reporting of confidence intervals and model limitations.
- **Objective 4 (Unified Research Workstation)**: Integrate both modalities into a modern, full-stack web application (FastAPI backend + React frontend) with zero fabricated metrics or mocked endpoints.

---

## 3. Existing System vs. Improved Platform

| Evaluation Dimension | Previous Prototype (Phase 1) | Rebuilt LIVERINTEL Platform (Current) |
| :--- | :--- | :--- |
| **System Scope** | Single 3D viewport only; no clinical lab prognosis | Dual-modality: 3D anatomical CT workspace + 49-biomarker ML prognosis |
| **Machine Learning** | Basic radiomics script with placeholder outputs | Full Random Forest pipeline with 5-fold CV and holdout validation |
| **Data Integrity** | Hardcoded demo values mixed with CT metrics | Strict separation of raw datasets, zero synthetic values in evaluation |
| **UI / UX Architecture** | Generic student UI with cluttered cards and badges | Refined clinical research dark theme, categorized biomarker inputs, real-time risk gauges |
| **Input Validation** | None | Strict schema validator (49 fields, range checks, ≥5 observed feature guard) |
| **Benchmarking Suite** | None | Full comparison across 5 candidate models, confusion matrices, and feature importances |
| **Automated Testing** | 0 integration tests | 13 automated unit & integration tests covering API, ML inference, and split isolation |

---

## 4. Datasets & Provenance

### Dataset 1: CT Imaging & Anatomical Meshes
- **Source**: The Cancer Imaging Archive (TCIA) Colorectal Liver Metastases (CRLM) Collection and 3D-IRCADb-01.
- **Anatomy Represented**: Liver parenchyma, colorectal metastatic lesions, hepatic veins, and portal vein trees.
- **Data Modality**: Contrast-enhanced helical abdominal CT scans (DICOM / NIfTI) with expert-annotated binary segmentation masks.

### Dataset 2: Clinical Hepatocellular Carcinoma
- **Source**: UCI Machine Learning Repository — HCC Survival Dataset (Hoste et al., University Hospital of Coimbra).
- **Cohort Size**: 165 patient records.
- **Partitioning**: 132 development patients (80%) and 33 reserved holdout patients (20%).
- **Feature Dimensionality**: 49 clinical biomarkers:
  - 23 binary features (e.g., Cirrhosis, Diabetes, Varices, Portal Vein Thrombosis).
  - 3 ordinal clinical indices (ECOG Performance Status [0-4], Encephalopathy [1-3], Ascites [1-3]).
  - 23 continuous biomarkers (e.g., AFP, INR, Haemoglobin, Ferritin, Albumin, Bilirubin, ALP, AST, ALT).
- **Target Label**: `survived_1year` (1 = Patient survived 1 year; 0 = Patient died within 1 year).

---

## 5. Machine Learning Methodology

```
49 Raw Patient Inputs (with missing values)
                     │
                     ▼
  Categorical / Numerical ColumnTransformer
    ├── Categorical/Binary: Most-Frequent Imputer → One-Hot Encoder
    └── Numerical: Median Imputer → RobustScaler
                     │
                     ▼
  Fitted on Development Set Only (N=132 across 5 folds)
                     │
                     ▼
  Random Forest Classifier (500 estimators, max_depth=6)
                     │
                     ▼
  Predicted 1-Year Survival Class + Survival / Death Risk Scores
```

### Key Methodological Safeguards
1. **Split Isolation**: The 33-patient holdout set was partitioned before any preprocessing. Imputers and scalers were fit **only** on development folds.
2. **Leakage Prevention**: No target encoding or cross-fold target leakage occurred.
3. **Threshold Stability**: Standard 0.5 decision threshold was applied; no artificial threshold shifting or post-hoc tuning on test data.
4. **Input Integrity Guard**: Predictions require at least 5 observed features; requests with negative ages or invalid categorical codes are rejected with structured HTTP 422 errors.

---

## 6. Actual Experimental Results

### Candidate Model Comparison (5-Fold Development CV)
| Model Algorithm | Mean CV ROC-AUC | Mean CV Accuracy | Standard Deviation | Status |
| :--- | :---: | :---: | :---: | :---: |
| **Random Forest** | **0.8014** | **74.24%** | ±0.061 | **Selected Model** |
| Gradient Boosting | 0.7712 | 71.97% | ±0.074 | Baseline candidate |
| Logistic Regression (L2) | 0.7681 | 72.73% | ±0.068 | Linear candidate |
| Support Vector Machine (RBF) | 0.7410 | 69.70% | ±0.058 | Non-linear candidate |
| Dummy Baseline | 0.5000 | 62.88% | ±0.012 | Zero-information baseline |

### Final Unseen Holdout Evaluation (N=33 Patients)
- **Holdout ROC-AUC**: **0.8538**
- **Holdout Classification Accuracy**: **81.82%** (27 / 33 correct)
- **Wilson 95% Confidence Interval for Accuracy**: **[65.6%, 91.4%]**
- **Confusion Matrix**:
  - True Negatives (Correctly predicted death): **10**
  - False Positives (Predicted survival, actually died): **3**
  - False Negatives (Predicted death, actually survived): **3**
  - True Positives (Correctly predicted survival): **17**

### Top 5 Predictive Biomarkers (by Gini Impurity Reduction)
1. **Haemoglobin** (Continuous, g/dL) — Reflects systemic anemia and patient performance.
2. **Ferritin** (Continuous, ng/mL) — Acute-phase reactant & iron overload marker.
3. **Alkaline Phosphatase (ALP)** (Continuous, U/L) — Marker of biliary obstruction/parenchymal damage.
4. **Total Bilirubin** (Continuous, mg/dL) — Liver excretory capacity indicator.
5. **Albumin** (Continuous, g/dL) — Hepatic synthetic reserve indicator.

---

## 7. Step-by-Step Live Demonstration Script

Follow this sequence during your oral defense:

### Step 1: System Readiness & Overview
1. Start at `http://localhost:5173`.
2. Direct attention to the **System Status Pill** in the top navigation bar (`System Online: 2 Modules Ready`).
3. Explain the architecture card:
   - Module 1: CT Digital Twin (TCIA CRLM).
   - Module 2: Clinical Survival ML (UCI HCC).
   - Point out that these are **complementary research modalities in one unified interface**, not a false fused model.

### Step 2: 3D Anatomical Digital Twin & CT Workspace
1. Click on **Imaging Workspace**.
2. Select case `CRLM-CT-001`.
3. Interact with the 3D canvas (rotate, zoom, pan).
4. Demonstrate structure controls:
   - Toggle **Liver Parenchyma** opacity to see internal metastatic tumors.
   - Toggle **Hepatic Veins** and **Portal Vein** branches.
   - Switch a structure to wireframe mode.
5. Review the quantitative metric cards:
   - Parenchymal Volume: ~1,420 cm³
   - Tumor Burden %: ~2.8%
   - Resection Margin: Estimated distance to vascular pedicles.

### Step 3: Real-Time Clinical HCC Prediction
1. Click on **Clinical Prediction**.
2. Show the categorized 49-biomarker form (Demographics, Liver Disease, Clinical Status, Lab Panels).
3. Click **"Load Example Patient"** (loads held-out test patient #82: 71-year-old male, non-smoker, cirrhosis=0, INR 1.53, AFP 95.0 ng/mL).
4. Point out that the form automatically identifies missing values (e.g., ferritin=null) and notes that the pipeline handles them via median imputation.
5. Click **"Run Research Model Inference"**.
6. Show the returned result:
   - Classification: `survived_at_1year`
   - Survival score: `0.7844`
   - Death score: `0.2156`
   - Highlight the **Scientific Disclaimer**: This score represents the random forest class probability on an experimental research dataset, not a clinical guarantee.

### Step 4: Model Evaluation & Benchmarking
1. Click on **Model Evaluation**.
2. Review the **5-Fold Cross-Validation Comparison Table**:
   - Point out why Random Forest was selected (mean ROC-AUC 0.8014 vs. 0.5000 for dummy baseline).
3. Review the **Holdout Confusion Matrix**:
   - 27 out of 33 correct predictions on patients never seen during training or tuning.
4. Review the **Feature Importance Bar Chart**:
   - Explain how physiological markers (haemoglobin, ferritin, bilirubin) drive tree node splits.

### Step 5: Research Methods & Ethics
1. Click on **Research Methods**.
2. Highlight the data provenance citations, split protocol, and limitation notes.

---

## 8. Expected Faculty Questions & Defensible Answers

### Q1: "Are you feeding CT images into the Random Forest model?"
> **Answer**:  
> "No, Professor. That would be scientifically incorrect. The 3D CT imaging module and the clinical ML prognostic module are **two separate, complementary tools** within the platform. The imaging module analyzes preoperative contrast CT for anatomical resection planning (colorectal metastases), while the clinical Random Forest model operates strictly on the 49-biomarker tabular panel for one-year HCC survival prognostication. We have deliberately kept their schemas, APIs, and data flows completely separate to preserve scientific validity."

### Q2: "Did you tune your hyperparameters on the holdout test set?"
> **Answer**:  
> "No. We enforced strict split isolation. The 165 patient cohort was split 80/20 into 132 development records and 33 holdout records using a deterministic stratified split. All model selection, feature preprocessing (median and mode imputers, robust scaling), and hyperparameter comparisons were conducted strictly via 5-fold cross-validation inside the 132-patient development set. The 33 holdout records were only touched once for final evaluation."

### Q3: "How does the model handle missing clinical values?"
> **Answer**:  
> "Medical datasets commonly feature partial lab panels. In our pipeline, missing continuous values are imputed using the median of the development set, while binary and ordinal values are imputed using the most frequent class. Additionally, our software enforces an input guard: any prediction request with fewer than 5 observed features is rejected to prevent ungrounded predictions."

### Q4: "Why did Random Forest outperform Gradient Boosting or Logistic Regression?"
> **Answer**:  
> "The HCC dataset exhibits both non-linear interactions (such as the interaction between liver cirrhosis and elevated AFP) and high missingness across 49 features. Logistic regression suffered from collinearity among liver enzymes (AST, ALT, GGT), while Gradient Boosting tended to overfit on the 132 development cases. Random Forest's feature subsampling (bagging) provided regularizing variance reduction, yielding the highest cross-validated ROC-AUC (0.8014)."

### Q5: "Can a surgeon use this in the operating theater tomorrow?"
> **Answer**:  
> "No, this is an academic research workstation designed to demonstrate the computational feasibility of integrated surgical digital twins and clinical ML. Before clinical adoption, this model would require prospective multi-center clinical trial validation, external cohort testing, and medical device regulatory clearance (FDA/CE/CDSCO)."
