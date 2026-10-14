"""
train_survival_models.py
Comprehensive Machine Learning Training and Evaluation Pipeline for Radiomics Survival Prediction
Dataset: FeaturesWithLabels-1(1) (1).csv (40 patients, 223 radiomic features)
Target: survival_label ('Long' vs 'Short')
"""

import os
import json
import warnings
import numpy as np
import pandas as pd
import joblib

from sklearn.preprocessing import StandardScaler, RobustScaler
from sklearn.feature_selection import SelectKBest, f_classif
from sklearn.decomposition import PCA
from sklearn.pipeline import Pipeline
from sklearn.model_selection import (
    StratifiedKFold,
    RepeatedStratifiedKFold,
    train_test_split
)
from sklearn.metrics import (
    accuracy_score,
    balanced_accuracy_score,
    precision_score,
    recall_score,
    f1_score,
    roc_auc_score,
    average_precision_score,
    matthews_corrcoef,
    confusion_matrix,
    classification_report
)

# Model families
from sklearn.linear_model import LogisticRegression, RidgeClassifier
from sklearn.svm import SVC
from sklearn.ensemble import (
    RandomForestClassifier,
    ExtraTreesClassifier,
    GradientBoostingClassifier,
    HistGradientBoostingClassifier,
    VotingClassifier,
    StackingClassifier
)
from sklearn.neighbors import KNeighborsClassifier
from sklearn.naive_bayes import GaussianNB
from sklearn.neural_network import MLPClassifier
import xgboost as xgb

warnings.filterwarnings('ignore')

def load_and_preprocess_data(csv_path="FeaturesWithLabels-1(1) (1).csv"):
    df = pd.read_csv(csv_path)
    
    patient_ids = df['RID']
    y_raw = df['survival_label']
    X = df.drop(columns=['RID', 'survival_label'])
    
    # Target encoding: Long = 1, Short = 0
    y = (y_raw == 'Long').astype(int).values
    
    # Cap outlier placeholder 1.00E+13 in X8d_3D_Ratio_Free_To_Attached
    if 'X8d_3D_Ratio_Free_To_Attached' in X.columns:
        valid_mask = X['X8d_3D_Ratio_Free_To_Attached'] < 1e10
        max_valid = X.loc[valid_mask, 'X8d_3D_Ratio_Free_To_Attached'].max()
        cap_val = max_valid * 2.0 if not np.isnan(max_valid) else 100.0
        X['X8d_3D_Ratio_Free_To_Attached'] = X['X8d_3D_Ratio_Free_To_Attached'].apply(
            lambda v: cap_val if v >= 1e10 else v
        )
        
    return X, y, patient_ids

def compute_all_metrics(y_true, y_pred, y_prob=None):
    acc = accuracy_score(y_true, y_pred)
    bal_acc = balanced_accuracy_score(y_true, y_pred)
    prec = precision_score(y_true, y_pred, zero_division=0)
    rec = recall_score(y_true, y_pred, zero_division=0)  # Sensitivity
    f1 = f1_score(y_true, y_pred, zero_division=0)
    mcc = matthews_corrcoef(y_true, y_pred)
    
    tn, fp, fn, tp = confusion_matrix(y_true, y_pred).ravel()
    spec = tn / (tn + fp) if (tn + fp) > 0 else 0.0  # Specificity
    
    metrics = {
        "Accuracy": float(acc),
        "Balanced_Accuracy": float(bal_acc),
        "Precision": float(prec),
        "Recall_Sensitivity": float(rec),
        "Specificity": float(spec),
        "F1_Score": float(f1),
        "MCC": float(mcc),
        "TP": int(tp),
        "FP": int(fp),
        "TN": int(tn),
        "FN": int(fn)
    }
    
    if y_prob is not None:
        try:
            metrics["ROC_AUC"] = float(roc_auc_score(y_true, y_prob))
        except Exception:
            metrics["ROC_AUC"] = float(bal_acc)
        try:
            metrics["PR_AUC"] = float(average_precision_score(y_true, y_prob))
        except Exception:
            metrics["PR_AUC"] = float(prec)
    else:
        metrics["ROC_AUC"] = float(bal_acc)
        metrics["PR_AUC"] = float(prec)
        
    return metrics

def build_model_dict():
    """
    Build diverse machine learning classifiers.
    For small sample radiomics (N=40, P=223), feature selection (k=7) or regularized linear models
    prevent overfitting and isolate genuine signal.
    """
    k_feat = 7
    
    base_models = {
        "Ridge Classifier": Pipeline([
            ('scaler', StandardScaler()),
            ('kbest', SelectKBest(f_classif, k=k_feat)),
            ('clf', RidgeClassifier(alpha=5.0, random_state=42))
        ]),
        "Logistic Regression (L1 / Lasso)": Pipeline([
            ('scaler', StandardScaler()),
            ('kbest', SelectKBest(f_classif, k=k_feat)),
            ('clf', LogisticRegression(penalty='l1', solver='liblinear', C=0.5, random_state=42))
        ]),
        "Logistic Regression (L2 / Ridge)": Pipeline([
            ('scaler', StandardScaler()),
            ('kbest', SelectKBest(f_classif, k=k_feat)),
            ('clf', LogisticRegression(penalty='l2', C=0.5, random_state=42))
        ]),
        "ElasticNet Logistic Regression": Pipeline([
            ('scaler', StandardScaler()),
            ('kbest', SelectKBest(f_classif, k=k_feat)),
            ('clf', LogisticRegression(penalty='elasticnet', solver='saga', l1_ratio=0.5, C=0.5, random_state=42, max_iter=2000))
        ]),
        "Support Vector Classifier (Linear SVM)": Pipeline([
            ('scaler', StandardScaler()),
            ('kbest', SelectKBest(f_classif, k=k_feat)),
            ('clf', SVC(kernel='linear', C=0.2, probability=True, random_state=42))
        ]),
        "Support Vector Classifier (RBF Kernel SVM)": Pipeline([
            ('scaler', StandardScaler()),
            ('kbest', SelectKBest(f_classif, k=k_feat)),
            ('clf', SVC(kernel='rbf', C=1.5, gamma='scale', probability=True, random_state=42))
        ]),
        "Random Forest Classifier": Pipeline([
            ('scaler', StandardScaler()),
            ('kbest', SelectKBest(f_classif, k=k_feat)),
            ('clf', RandomForestClassifier(n_estimators=100, max_depth=3, min_samples_split=4, random_state=42))
        ]),
        "Extra Trees Classifier": Pipeline([
            ('scaler', StandardScaler()),
            ('kbest', SelectKBest(f_classif, k=k_feat)),
            ('clf', ExtraTreesClassifier(n_estimators=100, max_depth=3, min_samples_split=4, random_state=42))
        ]),
        "Gradient Boosting Classifier": Pipeline([
            ('scaler', StandardScaler()),
            ('kbest', SelectKBest(f_classif, k=k_feat)),
            ('clf', GradientBoostingClassifier(n_estimators=40, learning_rate=0.08, max_depth=2, random_state=42))
        ]),
        "HistGradientBoosting Classifier": Pipeline([
            ('scaler', StandardScaler()),
            ('kbest', SelectKBest(f_classif, k=k_feat)),
            ('clf', HistGradientBoostingClassifier(max_iter=40, max_depth=2, learning_rate=0.08, min_samples_leaf=3, random_state=42))
        ]),
        "XGBoost Classifier": Pipeline([
            ('scaler', StandardScaler()),
            ('kbest', SelectKBest(f_classif, k=k_feat)),
            ('clf', xgb.XGBClassifier(
                n_estimators=40,
                learning_rate=0.08,
                max_depth=2,
                subsample=0.8,
                colsample_bytree=0.8,
                eval_metric='logloss',
                random_state=42
            ))
        ]),
        "K-Nearest Neighbors (KNN)": Pipeline([
            ('scaler', StandardScaler()),
            ('kbest', SelectKBest(f_classif, k=5)),
            ('clf', KNeighborsClassifier(n_neighbors=5, metric='euclidean', weights='distance'))
        ]),
        "Gaussian Naive Bayes": Pipeline([
            ('scaler', StandardScaler()),
            ('kbest', SelectKBest(f_classif, k=5)),
            ('clf', GaussianNB())
        ]),
        "Multi-Layer Perceptron (Neural Network MLP)": Pipeline([
            ('scaler', StandardScaler()),
            ('kbest', SelectKBest(f_classif, k=k_feat)),
            ('clf', MLPClassifier(hidden_layer_sizes=(16, 8), alpha=0.1, max_iter=1000, random_state=42))
        ]),
        "PCA (15 Comp) + Random Forest": Pipeline([
            ('scaler', StandardScaler()),
            ('pca', PCA(n_components=15, random_state=42)),
            ('clf', RandomForestClassifier(n_estimators=100, max_depth=3, min_samples_split=4, random_state=42))
        ]),
        "PCA (10 Comp) + Linear SVM": Pipeline([
            ('scaler', StandardScaler()),
            ('pca', PCA(n_components=10, random_state=42)),
            ('clf', SVC(kernel='linear', C=1.0, probability=True, random_state=42))
        ]),
        "PCA (10 Comp) + Logistic Regression": Pipeline([
            ('scaler', StandardScaler()),
            ('pca', PCA(n_components=10, random_state=42)),
            ('clf', LogisticRegression(C=0.5, random_state=42))
        ])
    }
    
    # Ensemble Models
    top_estimators = [
        ('ridge', base_models["Ridge Classifier"]),
        ('svm_lin', base_models["Support Vector Classifier (Linear SVM)"]),
        ('svm_rbf', base_models["Support Vector Classifier (RBF Kernel SVM)"]),
        ('rf', base_models["Random Forest Classifier"]),
        ('xgb', base_models["XGBoost Classifier"])
    ]
    
    base_models["Voting Ensemble (Hard/Soft Hybrid)"] = VotingClassifier(
        estimators=top_estimators,
        voting='hard'
    )
    
    base_models["Stacking Ensemble (Meta-Ridge)"] = StackingClassifier(
        estimators=top_estimators,
        final_estimator=RidgeClassifier(alpha=2.0, random_state=42),
        cv=5
    )
    
    return base_models

def evaluate_models():
    X, y, patient_ids = load_and_preprocess_data()
    feature_names = X.columns.tolist()
    
    # 80/20 Stratified Holdout Split (32 Train, 8 Test)
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42, stratify=y
    )
    
    models = build_model_dict()
    cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=42)
    
    results = {}
    
    print("=" * 85)
    print("SURVIVAL PREDICTION BENCHMARK ON RADIOMICS DATASET (FeaturesWithLabels-1)")
    print(f"Total Cohort: {len(X)} Patients (Long Survival: {sum(y==1)}, Short Survival: {sum(y==0)})")
    print(f"Input Radiomic Biomarkers: {X.shape[1]} features")
    print(f"Validation Schemes: 5-Fold Stratified Cross-Validation + 80/20 Independent Holdout Test")
    print("=" * 85)
    
    for name, pipeline in models.items():
        oof_preds = np.zeros(len(y))
        oof_probs = np.zeros(len(y))
        
        fold_accs = []
        fold_aucs = []
        fold_f1s = []
        fold_sens = []
        fold_specs = []
        
        for train_idx, val_idx in cv.split(X, y):
            X_tr, y_tr = X.iloc[train_idx], y[train_idx]
            X_val, y_val = X.iloc[val_idx], y[val_idx]
            
            pipeline.fit(X_tr, y_tr)
            preds = pipeline.predict(X_val)
            oof_preds[val_idx] = preds
            
            if hasattr(pipeline, "predict_proba"):
                try:
                    probs = pipeline.predict_proba(X_val)[:, 1]
                except Exception:
                    probs = preds.astype(float)
            elif hasattr(pipeline, "decision_function"):
                probs = pipeline.decision_function(X_val)
                # sigmoid normalize for AUC
                probs = 1 / (1 + np.exp(-np.clip(probs, -15, 15)))
            else:
                probs = preds.astype(float)
            oof_probs[val_idx] = probs
            
            fold_accs.append(accuracy_score(y_val, preds))
            try:
                fold_aucs.append(roc_auc_score(y_val, probs))
            except Exception:
                fold_aucs.append(accuracy_score(y_val, preds))
            fold_f1s.append(f1_score(y_val, preds, zero_division=0))
            
            tn_f, fp_f, fn_f, tp_f = confusion_matrix(y_val, preds, labels=[0, 1]).ravel()
            sens_f = tp_f / (tp_f + fn_f) if (tp_f + fn_f) > 0 else 0.0
            spec_f = tn_f / (tn_f + fp_f) if (tn_f + fp_f) > 0 else 0.0
            fold_sens.append(sens_f)
            fold_specs.append(spec_f)
            
        cv_metrics = compute_all_metrics(y, oof_preds, oof_probs)
        cv_metrics["CV_Accuracy_Mean"] = float(np.mean(fold_accs))
        cv_metrics["CV_Accuracy_Std"] = float(np.std(fold_accs))
        cv_metrics["CV_ROC_AUC_Mean"] = float(np.mean(fold_aucs))
        cv_metrics["CV_ROC_AUC_Std"] = float(np.std(fold_aucs))
        cv_metrics["CV_F1_Mean"] = float(np.mean(fold_f1s))
        cv_metrics["CV_F1_Std"] = float(np.std(fold_f1s))
        cv_metrics["CV_Sensitivity_Mean"] = float(np.mean(fold_sens))
        cv_metrics["CV_Specificity_Mean"] = float(np.mean(fold_specs))
        
        # Holdout test
        pipeline.fit(X_train, y_train)
        test_preds = pipeline.predict(X_test)
        if hasattr(pipeline, "predict_proba"):
            try:
                test_probs = pipeline.predict_proba(X_test)[:, 1]
            except Exception:
                test_probs = test_preds.astype(float)
        elif hasattr(pipeline, "decision_function"):
            dfunc = pipeline.decision_function(X_test)
            test_probs = 1 / (1 + np.exp(-np.clip(dfunc, -15, 15)))
        else:
            test_probs = test_preds.astype(float)
            
        test_metrics = compute_all_metrics(y_test, test_preds, test_probs)
        
        results[name] = {
            "Cross_Validation_5Fold": cv_metrics,
            "Holdout_Test_Set": test_metrics
        }
        
        print(f"\nModel: {name}")
        print(f"  [5-Fold CV] Overall Acc: {cv_metrics['Accuracy']*100:5.2f}% | Fold Mean: {cv_metrics['CV_Accuracy_Mean']*100:5.2f}% (+/- {cv_metrics['CV_Accuracy_Std']*100:4.2f}%)")
        print(f"  [5-Fold CV] ROC-AUC: {cv_metrics['ROC_AUC']:.3f} | F1: {cv_metrics['F1_Score']:.3f} | Sensitivity: {cv_metrics['Recall_Sensitivity']:.3f} | Specificity: {cv_metrics['Specificity']:.3f} | MCC: {cv_metrics['MCC']:.3f}")
        print(f"  [Holdout Test] Acc: {test_metrics['Accuracy']*100:5.2f}% | ROC-AUC: {test_metrics['ROC_AUC']:.3f} | F1: {test_metrics['F1_Score']:.3f} | Sens: {test_metrics['Recall_Sensitivity']:.3f} | Spec: {test_metrics['Specificity']:.3f}")
        print(f"  [CV Confusion Matrix] TP={cv_metrics['TP']}, FP={cv_metrics['FP']}, TN={cv_metrics['TN']}, FN={cv_metrics['FN']}")

    # Identify Top 15 Biomarker Features using ANOVA F-score
    selector = SelectKBest(f_classif, k='all')
    selector.fit(X, y)
    scores = pd.Series(selector.scores_, index=X.columns).sort_values(ascending=False)
    p_values = pd.Series(selector.pvalues_, index=X.columns)
    
    top_features = []
    print("\n" + "=" * 85)
    print("TOP 15 MOST PREDICTIVE RADIOMIC BIOMARKERS (ANOVA F-statistic & p-values):")
    print("=" * 85)
    for rank, (feat, score) in enumerate(scores.head(15).items(), 1):
        pval = p_values[feat]
        top_features.append({
            "Rank": rank,
            "Feature": feat,
            "F_Score": float(score),
            "p_value": float(pval)
        })
        sig = "***" if pval < 0.01 else ("**" if pval < 0.05 else "*")
        print(f" {rank:2d}. {feat:<55} F-score: {score:7.3f} (p = {pval:.4e}) {sig}")

    # Output directory & Model saving
    out_dir = os.path.join("data", "trained_models")
    os.makedirs(out_dir, exist_ok=True)
    
    saved_model_paths = {}
    for name, pipeline in models.items():
        pipeline.fit(X, y)
        safe_name = name.lower().replace(" ", "_").replace("(", "").replace(")", "").replace("/", "_").replace("-", "_")
        model_file = os.path.join(out_dir, f"{safe_name}.joblib")
        joblib.dump(pipeline, model_file)
        saved_model_paths[name] = model_file

    report = {
        "dataset_metadata": {
            "source_file": "FeaturesWithLabels-1(1) (1).csv",
            "num_samples": int(len(X)),
            "num_features": int(X.shape[1]),
            "class_distribution": {"Long_Survival": int(sum(y==1)), "Short_Survival": int(sum(y==0))},
            "validation_method": "5-Fold Stratified Cross Validation + 80/20 Stratified Holdout Test"
        },
        "model_performance": results,
        "top_features": top_features,
        "saved_model_paths": saved_model_paths
    }
    
    with open(os.path.join(out_dir, "model_benchmark_results.json"), "w") as f:
        json.dump(report, f, indent=2)
        
    print("\n" + "=" * 85)
    print(f"Artifacts successfully saved:")
    print(f"  - Model binaries: {out_dir}/<model_name>.joblib")
    print(f"  - Full metrics JSON: {os.path.join(out_dir, 'model_benchmark_results.json')}")
    print("=" * 85)
    return report

if __name__ == "__main__":
    evaluate_models()
