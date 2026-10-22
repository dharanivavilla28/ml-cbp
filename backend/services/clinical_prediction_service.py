import os
import sys
import json
import logging
from pathlib import Path
from typing import Dict, Any, List, Optional, Union
import pandas as pd
import joblib

from backend.core.config import BASE_DIR

logger = logging.getLogger(__name__)

# liver-ml-only sits in Downloads next to liver-ml-only-trained, NOT inside mlcbp
_LIVER_ML_CANDIDATES = [
    BASE_DIR / "liver-ml-only",                                                      # if symlinked/copied
    BASE_DIR.parent / "liver-ml-only",                                               # sibling of mlcbp
    Path.home() / "Downloads" / "liver-ml-only-trained" / "liver-ml-only",          # actual location
    Path("C:/Users/Admin/Downloads/liver-ml-only-trained/liver-ml-only"),            # absolute fallback
]

LIVER_ML_DIR = next((p for p in _LIVER_ML_CANDIDATES if p.exists()), _LIVER_ML_CANDIDATES[0])

if str(LIVER_ML_DIR) not in sys.path and LIVER_ML_DIR.exists():
    sys.path.insert(0, str(LIVER_ML_DIR))

class ClinicalPredictionService:
    """
    Manages loading, evaluation retrieval, schema management, and inference
    for the Clinical HCC Survival Random Forest model from liver-ml-only.
    """

    def __init__(self, ml_dir: Optional[Path] = None):
        self.ml_dir = ml_dir or LIVER_ML_DIR
        self.model_path = self.ml_dir / "models" / "selected_model.joblib"
        self.metrics_path = self.ml_dir / "results" / "metrics.json"
        self.cv_path = self.ml_dir / "results" / "cv_comparison.csv"
        self.importance_path = self.ml_dir / "results" / "exploratory_feature_importance.csv"
        self.holdout_preds_path = self.ml_dir / "results" / "holdout_predictions.csv"
        self.schema_path = self.ml_dir / "data" / "feature_schema.csv"
        self.example_patient_path = self.ml_dir / "examples" / "patient.json"

        self._artifact = None
        self._metrics_cache = None
        self._cv_cache = None
        self._importance_cache = None
        self._schema_cache = None
        self._example_patient_cache = None

    def is_ready(self) -> bool:
        """Checks whether the model artifact and directory exist and can be loaded."""
        try:
            artifact = self.get_artifact()
            return artifact is not None and "pipeline" in artifact
        except Exception as e:
            logger.warning(f"Clinical model readiness check failed: {e}")
            return False

    def get_artifact(self) -> Dict[str, Any]:
        """Loads and caches the trained pipeline artifact."""
        if self._artifact is None:
            if not self.model_path.exists():
                raise FileNotFoundError(f"Selected model artifact not found at {self.model_path}")
            # Ensure sys.path contains liver-ml-only so unpickling can find any custom modules if needed
            if str(self.ml_dir) not in sys.path:
                sys.path.insert(0, str(self.ml_dir))
            self._artifact = joblib.load(self.model_path)
            logger.info(f"Loaded clinical model: {self._artifact.get('model_name')}")
        return self._artifact

    def get_model_info(self) -> Dict[str, Any]:
        """Returns model metadata, target definition, feature count, and headline evaluation."""
        metrics = self.get_metrics()
        ds = metrics.get("dataset", {})
        holdout = metrics.get("reserved_holdout", {}).get(metrics.get("selected_model", "random_forest"), {})
        cv = metrics.get("development_cross_validation", {}).get(metrics.get("selected_model", "random_forest"), {}).get("pooled_oof", {})

        return {
            "model_name": self.get_artifact().get("model_name", "random_forest"),
            "dataset_name": ds.get("source", "UCI HCC Survival"),
            "dataset_doi": ds.get("doi", "10.24432/C5TS4S"),
            "target": "1-year survival status (survived_1year: 1=survived, 0=deceased)",
            "classification_threshold": metrics.get("threshold", 0.5),
            "positive_class": metrics.get("positive_class", "survived at one year"),
            "selection_rule": metrics.get("selection_rule", "highest mean development five-fold ROC-AUC"),
            "total_records": ds.get("records", 165),
            "development_records": ds.get("development_records", 132),
            "holdout_records": ds.get("holdout_records", 33),
            "total_features": ds.get("features", 49),
            "mean_cv_roc_auc": round(cv.get("mean_fold_auc", 0.8014), 4),
            "pooled_cv_roc_auc": round(cv.get("roc_auc", 0.7827), 4),
            "pooled_cv_accuracy": round(cv.get("accuracy", 0.7273) * 100, 2),
            "holdout_roc_auc": round(holdout.get("roc_auc", 0.8538), 4),
            "holdout_accuracy": round(holdout.get("accuracy", 0.8182) * 100, 2),
            "holdout_balanced_accuracy": round(holdout.get("balanced_accuracy", 0.8096) * 100, 2),
            "holdout_f1_survived": round(holdout.get("f1_survived", 0.8500), 4),
            "holdout_recall_died": round(holdout.get("recall_died", 0.7692) * 100, 2),
            "wilson_95_interval": "65.6% - 91.4%",
            "baseline_holdout_accuracy": 60.61,
            "baseline_holdout_roc_auc": 0.5000,
            "disclaimer": "Experimental clinical research tool. Not clinically validated for patient prognosis or therapy selection."
        }

    def get_metrics(self) -> Dict[str, Any]:
        """Returns the full parsed metrics.json dictionary."""
        if self._metrics_cache is None:
            if not self.metrics_path.exists():
                return {}
            with open(self.metrics_path, "r", encoding="utf-8") as f:
                self._metrics_cache = json.load(f)
        return self._metrics_cache

    def get_cv_comparison(self) -> List[Dict[str, Any]]:
        """Returns the parsed cv_comparison.csv table as a list of dicts."""
        if self._cv_cache is None:
            if not self.cv_path.exists():
                return []
            df = pd.read_csv(self.cv_path)
            self._cv_cache = df.to_dict(orient="records")
        return self._cv_cache

    def get_feature_importance(self) -> List[Dict[str, Any]]:
        """Returns the exploratory feature importance table sorted by AUC drop."""
        if self._importance_cache is None:
            if not self.importance_path.exists():
                return []
            df = pd.read_csv(self.importance_path)
            self._importance_cache = df.to_dict(orient="records")
        return self._importance_cache

    def get_feature_schema(self) -> List[Dict[str, Any]]:
        """Returns the 49 feature schema definitions with validation rules."""
        if self._schema_cache is None:
            if not self.schema_path.exists():
                return []
            df = pd.read_csv(self.schema_path)
            self._schema_cache = df.to_dict(orient="records")
        return self._schema_cache

    def get_example_patient(self) -> Dict[str, Any]:
        """Returns the standard holdout example patient record."""
        if self._example_patient_cache is None:
            if not self.example_patient_path.exists():
                return {}
            with open(self.example_patient_path, "r", encoding="utf-8") as f:
                self._example_patient_cache = json.load(f)
        return self._example_patient_cache

    def get_evaluation_data(self) -> Dict[str, Any]:
        """Consolidated payload for the Model Evaluation dashboard."""
        metrics = self.get_metrics()
        cv_table = self.get_cv_comparison()
        importance = self.get_feature_importance()
        model_info = self.get_model_info()

        # Extract selected model holdout confusion matrix
        holdout_dict = metrics.get("reserved_holdout", {}).get(metrics.get("selected_model", "random_forest"), {})
        cm_holdout = holdout_dict.get("confusion_matrix", [[10, 3], [3, 17]])

        # Development pooled confusion matrix
        dev_dict = metrics.get("development_cross_validation", {}).get(metrics.get("selected_model", "random_forest"), {}).get("pooled_oof", {})
        cm_dev = dev_dict.get("confusion_matrix", [[28, 22], [14, 68]])

        return {
            "model_info": model_info,
            "cv_comparison": cv_table,
            "feature_importance": importance,
            "selected_model_metrics": {
                "holdout": holdout_dict,
                "development_pooled": dev_dict
            },
            "confusion_matrices": {
                "holdout": {
                    "matrix": cm_holdout,
                    "labels": ["Died within 1 yr (0)", "Survived at 1 yr (1)"],
                    "description": "Actual rows × Predicted columns for reserved holdout (N=33)"
                },
                "development": {
                    "matrix": cm_dev,
                    "labels": ["Died within 1 yr (0)", "Survived at 1 yr (1)"],
                    "description": "Pooled Out-of-Fold predictions across 5-fold CV (N=132)"
                }
            },
            "dataset_composition": {
                "total_records": 165,
                "development_records": 132,
                "holdout_records": 33,
                "survived_total": 102,
                "died_total": 63,
                "missing_feature_cells": 826,
                "missing_fraction": 0.1022,
                "folds_count": 5
            }
        }

    def predict(self, payload: Union[Dict[str, Any], List[Dict[str, Any]]]) -> List[Dict[str, Any]]:
        """
        Executes clinical inference using the saved Random Forest pipeline and hccml input validation.
        """
        from hccml.data import input_frame

        artifact = self.get_artifact()
        pipeline = artifact["pipeline"]

        # Validate input schema and build preprocessed dataframe
        X, notes = input_frame(payload)

        # Run pipeline inference
        scores = pipeline.predict_proba(X)[:, 1]

        results = []
        for p, note in zip(scores, notes):
            p_float = float(p)
            predicted_class = int(p_float >= 0.5)
            prediction_label = "survived_at_1year" if predicted_class == 1 else "died_within_1year"

            results.append({
                "prediction": prediction_label,
                "predicted_class": predicted_class,
                "survival_score": round(p_float, 4),
                "death_score": round(1.0 - p_float, 4),
                "model": artifact.get("model_name", "random_forest"),
                "note": note,
                "threshold": 0.5,
                "research_only": True,
                "scientific_interpretation": (
                    f"Model classification: {'Survived at one year' if predicted_class == 1 else 'Died within one year'}. "
                    f"Returned survival score is {round(p_float, 4)} (classification threshold 0.50). "
                    "This is an experimental score derived from the 49-feature UCI HCC dataset. "
                    "It is NOT an individualized or calibrated survival probability."
                )
            })

        return results

# Singleton service instance
clinical_service = ClinicalPredictionService()
