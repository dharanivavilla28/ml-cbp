import logging
from typing import Dict, Any, List, Optional, Union
from fastapi import APIRouter, HTTPException, status
from pydantic import BaseModel, Field

from backend.services.clinical_prediction_service import clinical_service

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/clinical", tags=["clinical-prediction"])

class ClinicalPredictionItem(BaseModel):
    prediction: str = Field(..., description="Binary prediction label: 'survived_at_1year' or 'died_within_1year'")
    predicted_class: int = Field(..., description="1 for survived, 0 for died")
    survival_score: float = Field(..., description="Model survival score (0.0 to 1.0)")
    death_score: float = Field(..., description="Model death score (1.0 - survival_score)")
    model: str = Field(..., description="Trained model identifier")
    note: str = Field(..., description="Data imputation and missing feature notes")
    threshold: float = Field(0.5, description="Classification decision threshold")
    research_only: bool = Field(True, description="Strict research-only flag")
    scientific_interpretation: str = Field(..., description="Defensible scientific description of score")

@router.get("/health")
def clinical_health():
    """
    Checks whether the clinical model artifact is loaded and operational.
    """
    ready = clinical_service.is_ready()
    return {
        "status": "ready" if ready else "unavailable",
        "model_loaded": ready,
        "model_name": "random_forest" if ready else None,
        "features_count": 49
    }

@router.get("/model-info")
def get_model_info():
    """
    Returns model metadata, target definition, selection rule, and evaluation summary.
    """
    try:
        return clinical_service.get_model_info()
    except Exception as e:
        logger.error(f"Error fetching model info: {e}")
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=f"Clinical model service unavailable: {str(e)}"
        )

@router.get("/schema")
def get_feature_schema():
    """
    Returns the 49-feature schema with data types, units, and allowed category codings.
    """
    return clinical_service.get_feature_schema()

@router.get("/evaluation")
def get_evaluation_data():
    """
    Returns recorded evaluation results: CV comparison, feature importance,
    holdout evaluation, and confusion matrices directly from verified training artifacts.
    """
    try:
        return clinical_service.get_evaluation_data()
    except Exception as e:
        logger.error(f"Error fetching evaluation data: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to load evaluation artifacts: {str(e)}"
        )

@router.get("/example-patient")
def get_example_patient():
    """
    Returns the bundled holdout patient example for reproducible demonstration.
    """
    patient = clinical_service.get_example_patient()
    if not patient:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Example patient fixture not found."
        )
    return patient

@router.post("/predict", response_model=List[ClinicalPredictionItem])
def predict_clinical_survival(payload: Union[Dict[str, Any], List[Dict[str, Any]]]):
    """
    Executes clinical survival prediction using the trained Random Forest model.
    Validates input features, checks bounds, imputes missing values using training-fitted imputer,
    and returns research scores.
    """
    if not clinical_service.is_ready():
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Clinical prediction model is not ready or failed to load."
        )

    try:
        results = clinical_service.predict(payload)
        return results
    except ValueError as ve:
        # Input validation error from hccml.data
        logger.warning(f"Validation failure in clinical prediction: {ve}")
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Input validation error: {str(ve)}"
        )
    except Exception as e:
        logger.error(f"Internal error during clinical inference: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Prediction failed: {str(e)}"
        )
