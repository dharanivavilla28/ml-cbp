"""
backend/api/survival.py
FastAPI router for AI Radiomics Survival Prediction & Model Benchmarks.
Serves model benchmark metrics, radiomic biomarker profiles, and inference predictions.
"""

import os
import json
from pathlib import Path
from typing import Dict, Any, List, Optional
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
import pandas as pd
import numpy as np
import joblib

router = APIRouter(prefix="/api/survival", tags=["survival"])

ROOT_DIR = Path(__file__).resolve().parent.parent.parent
RESULT_DIR = ROOT_DIR / "result"
BENCHMARK_JSON = RESULT_DIR / "model_benchmark_results.json"
TRAINED_MODELS_DIR = RESULT_DIR / "trained_models"
CSV_PATH = ROOT_DIR / "FeaturesWithLabels-1(1) (1).csv"

# In-memory cache for models and benchmark data
_benchmark_cache = None
_df_cache = None
_models_cache = {}

def get_benchmark_data() -> Dict[str, Any]:
    global _benchmark_cache
    if _benchmark_cache is None:
        if BENCHMARK_JSON.exists():
            with open(BENCHMARK_JSON, "r") as f:
                _benchmark_cache = json.load(f)
        else:
            _benchmark_cache = {"model_performance": {}, "top_features": []}
    return _benchmark_cache

def get_features_df() -> pd.DataFrame:
    global _df_cache
    if _df_cache is None and CSV_PATH.exists():
        _df_cache = pd.read_csv(CSV_PATH)
        if 'X8d_3D_Ratio_Free_To_Attached' in _df_cache.columns:
            valid_mask = _df_cache['X8d_3D_Ratio_Free_To_Attached'] < 1e10
            max_valid = _df_cache.loc[valid_mask, 'X8d_3D_Ratio_Free_To_Attached'].max()
            cap_val = max_valid * 2.0 if not np.isnan(max_valid) else 100.0
            _df_cache['X8d_3D_Ratio_Free_To_Attached'] = _df_cache['X8d_3D_Ratio_Free_To_Attached'].apply(
                lambda v: cap_val if v >= 1e10 else v
            )
    return _df_cache

def load_trained_model(safe_name: str):
    if safe_name not in _models_cache:
        model_file = TRAINED_MODELS_DIR / f"{safe_name}.joblib"
        if not model_file.exists():
            # Try alternate naming
            for f in TRAINED_MODELS_DIR.glob("*.joblib"):
                if safe_name in f.stem:
                    model_file = f
                    break
        if model_file.exists():
            _models_cache[safe_name] = joblib.load(model_file)
        else:
            return None
    return _models_cache.get(safe_name)

class PredictionRequest(BaseModel):
    model_config = {"protected_namespaces": ()}
    
    model_name: Optional[str] = "random_forest_classifier"
    patient_id: Optional[str] = None
    custom_features: Optional[Dict[str, float]] = None

@router.get("/benchmark")
def get_benchmark():
    """
    Returns full benchmark comparison metrics across all 16 ML models.
    """
    return get_benchmark_data()

@router.get("/models")
def list_models():
    """
    Returns summary list of all evaluated models with key metrics.
    """
    bdata = get_benchmark_data()
    perf = bdata.get("model_performance", {})
    summary = []
    
    for name, m in perf.items():
        cv = m.get("Cross_Validation_5Fold", {})
        test = m.get("Holdout_Test_Set", {})
        safe_key = name.lower().replace(" ", "_").replace("(", "").replace(")", "").replace("/", "_").replace("-", "_")
        summary.append({
            "model_name": name,
            "safe_key": safe_key,
            "cv_accuracy": round(cv.get("Accuracy", 0) * 100, 1),
            "cv_roc_auc": round(cv.get("ROC_AUC", 0), 3),
            "cv_f1": round(cv.get("F1_Score", 0), 3),
            "cv_sensitivity": round(cv.get("Recall_Sensitivity", 0) * 100, 1),
            "cv_specificity": round(cv.get("Specificity", 0) * 100, 1),
            "test_accuracy": round(test.get("Accuracy", 0) * 100, 1),
            "test_roc_auc": round(test.get("ROC_AUC", 0), 3),
            "test_f1": round(test.get("F1_Score", 0), 3),
            "cv_confusion_matrix": {
                "tp": cv.get("TP", 0),
                "fp": cv.get("FP", 0),
                "tn": cv.get("TN", 0),
                "fn": cv.get("FN", 0)
            }
        })
    # Sort with best models first
    summary.sort(key=lambda x: (x["cv_roc_auc"], x["cv_accuracy"]), reverse=True)
    return summary

@router.get("/biomarkers")
def get_top_biomarkers():
    """
    Returns top ranked radiomic biomarkers with ANOVA F-statistics and p-values.
    """
    bdata = get_benchmark_data()
    return bdata.get("top_features", [])

@router.get("/patients")
def list_radiomic_patients():
    """
    Returns list of patient IDs available in FeaturesWithLabels dataset.
    """
    df = get_features_df()
    if df is None:
        return []
    return [
        {
            "rid": row["RID"],
            "survival_label": row["survival_label"],
            "longest_diameter_mm": row.get("Longest.Diameter..mm.", None),
            "volume_cm": row.get("Volume..cm..", None),
            "mean_hu": row.get("Mean..HU.", None)
        }
        for _, row in df.iterrows()
    ]

@router.post("/predict")
def predict_survival(req: PredictionRequest):
    """
    Predicts survival prognosis (Long vs Short) using the selected trained model.
    """
    df = get_features_df()
    if df is None:
        raise HTTPException(status_code=500, detail="Features dataset not loaded.")
        
    feature_cols = [c for c in df.columns if c not in ['RID', 'survival_label']]
    
    # 1. Determine input features
    if req.patient_id:
        patient_row = df[df['RID'] == req.patient_id]
        if patient_row.empty:
            patient_row = df.iloc[0:1]
        X_sample = patient_row[feature_cols]
        actual_label = patient_row['survival_label'].values[0] if not patient_row.empty else "Unknown"
    elif req.custom_features:
        row_dict = {col: req.custom_features.get(col, df[col].median()) for col in feature_cols}
        X_sample = pd.DataFrame([row_dict])
        actual_label = "Simulated"
    else:
        # Default to median profile
        X_sample = pd.DataFrame([df[feature_cols].median()])
        actual_label = "Cohort Median"
        
    # 2. Load model
    model = load_trained_model(req.model_name or "random_forest_classifier")
    if model is None:
        # Fallback to first available model
        for f in TRAINED_MODELS_DIR.glob("*.joblib"):
            model = joblib.load(f)
            break
            
    if model is None:
        raise HTTPException(status_code=500, detail="No trained model found.")
        
    try:
        pred_class = int(model.predict(X_sample)[0])
        if hasattr(model, "predict_proba"):
            probs = model.predict_proba(X_sample)[0]
            prob_long = float(probs[1])
            prob_short = float(probs[0])
        elif hasattr(model, "decision_function"):
            score = float(model.decision_function(X_sample)[0])
            prob_long = float(1 / (1 + np.exp(-score)))
            prob_short = float(1 - prob_long)
        else:
            prob_long = 1.0 if pred_class == 1 else 0.0
            prob_short = 1.0 - prob_long
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Inference error: {str(e)}")
        
    # Extract key biomarker values for radar/bar comparison
    key_features = [
        "X3D.Laws.features..E5.S5.R5.Layer.1",
        "X3D.Laws.features..W5.E5.L5.Layer.1",
        "X3D.Laws.features..S5.S5.R5.Layer.1",
        "X8c_3D_Relative_Border_To_PleuralWall",
        "avgLRE",
        "avgSRE",
        "Elliptic.Fit"
    ]
    biomarker_profile = []
    for k in key_features:
        if k in df.columns:
            patient_val = float(X_sample[k].values[0])
            cohort_median = float(df[k].median())
            cohort_std = float(df[k].std()) if df[k].std() > 0 else 1.0
            z_score = float((patient_val - cohort_median) / cohort_std)
            biomarker_profile.append({
                "feature": k,
                "patient_value": round(patient_val, 4),
                "cohort_median": round(cohort_median, 4),
                "z_score": round(z_score, 2)
            })
            
    return {
        "model_used": req.model_name,
        "prediction_class": "Long Survival" if pred_class == 1 else "Short Survival",
        "prediction_code": pred_class,
        "probability_long_survival": round(prob_long * 100, 1),
        "probability_short_survival": round(prob_short * 100, 1),
        "risk_level": "Low Mortality Risk" if prob_long >= 0.55 else ("Moderate Risk" if prob_long >= 0.45 else "High Mortality Risk"),
        "actual_ground_truth": actual_label,
        "confidence": round(max(prob_long, prob_short) * 100, 1),
        "biomarker_profile": biomarker_profile
    }
