# Machine Learning Survival Prediction Benchmark & Evaluation Results

This folder contains the complete trained machine learning models, benchmark metrics, feature importance analyses, and evaluation summaries derived from the radiomic dataset **`FeaturesWithLabels-1(1) (1).csv`**.

---

## 1. Dataset Summary

* **Dataset Path**: `FeaturesWithLabels-1(1) (1).csv`
* **Cohort Size ($N$)**: 40 Patients
* **Target Classes**:
  * **Long Survival (`1`)**: 20 Patients (50.0%)
  * **Short Survival (`0`)**: 20 Patients (50.0%)
* **Radiomic Features ($P$)**: 223 Quantitative Imaging Biomarkers
  * 3D Laws Texture Energy Features (E5, L5, S5, R5, W5 combinations)
  * Gray-Level Co-occurrence Matrix (GLCM) Co-occurrence Statistics
  * 3D Discrete Wavelet Decomposition Coefficients
  * Morphological & Shape Features (Elliptic Fit, Circularity, Convexity, Compactness)
  * Anatomical Border Attachments (Pleural wall & Lung relative border ratios)
  * Hounsfield Unit (HU) Intensity Statistics (Mean, SD, Skewness, Kurtosis)

---

## 2. Models Evaluated

We implemented and evaluated **16 distinct machine learning architectures** across 7 algorithmic families:

1. **Regularized Linear Classifiers**:
   * **Ridge Classifier** ($L_2$ penalty)
   * **Lasso Logistic Regression** ($L_1$ sparsity penalty via `liblinear`)
   * **Ridge Logistic Regression** ($L_2$ penalty via `lbfgs`)
   * **ElasticNet Logistic Regression** ($L_1 + L_2$ convex combination via `saga`)
2. **Support Vector Machines (SVM)**:
   * **Linear Support Vector Classifier (Linear SVM)**
   * **Non-linear Support Vector Classifier (RBF Kernel SVM)**
3. **Tree-Based & Gradient Boosting Classifiers**:
   * **Random Forest Classifier** (Bagging with randomized decision trees)
   * **Extra Trees Classifier** (Extremely Randomized Trees)
   * **Gradient Boosting Classifier** (Sequential stage-wise boosting)
   * **HistGradientBoosting Classifier** (Histogram-based gradient boosting)
   * **XGBoost Classifier** (Extreme Gradient Boosting with regularized objective)
4. **Distance & Bayesian Models**:
   * **K-Nearest Neighbors (KNN)** (Distance-weighted Euclidean neighborhood)
   * **Gaussian Naive Bayes (GNB)** (Probabilistic conditional independence)
5. **Neural Networks**:
   * **Multi-Layer Perceptron (MLP)** (Feedforward artificial neural network, hidden layers: `(16, 8)`)
6. **Dimensionality Reduction Pipelines**:
   * **PCA (15 Comp) + Random Forest**
   * **PCA (10 Comp) + Linear SVM**
   * **PCA (10 Comp) + Logistic Regression**
7. **Ensembles**:
   * **Voting Classifier** (Consensus ensemble of diverse estimators)
   * **Stacking Classifier** (Meta-learner blending predictions across base models)

---

## 3. Benchmark Metric Results

### A. 5-Fold Stratified Cross-Validation (Out-of-Fold Evaluation)

Each model was evaluated using strict **5-Fold Stratified Cross-Validation** to prevent data leakage. Every patient sample was evaluated out-of-fold:

| Model | Overall CV Acc | Fold Mean Acc ($\pm$ Std) | ROC-AUC | F1-Score | Sensitivity (Recall) | Specificity | Precision | MCC | Confusion Matrix (TP, FP, TN, FN) |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **PCA (15) + Random Forest** | **52.5%** | **52.5% $\pm$ 9.4%** | 0.435 | 0.537 | 55.0% | 50.0% | 52.4% | +0.050 | TP=11, FP=10, TN=10, FN=9 |
| **K-Nearest Neighbors (KNN)** | **52.5%** | **52.5% $\pm$ 24.2%** | 0.511 | 0.537 | 55.0% | 50.0% | 52.4% | +0.050 | TP=11, FP=10, TN=10, FN=9 |
| **Voting Ensemble** | **52.5%** | **52.5% $\pm$ 14.6%** | 0.525 | 0.537 | 55.0% | 50.0% | 52.4% | +0.050 | TP=11, FP=10, TN=10, FN=9 |
| **Random Forest Classifier** | **50.0%** | **50.0% $\pm$ 17.7%** | 0.525 | 0.524 | 55.0% | 45.0% | 50.0% | 0.000 | TP=11, FP=11, TN=9, FN=9 |
| **Linear SVM** | **50.0%** | **50.0% $\pm$ 17.7%** | 0.448 | 0.500 | 50.0% | 50.0% | 50.0% | 0.000 | TP=10, FP=10, TN=10, FN=10 |
| **Logistic Regression (L1 / Lasso)** | **50.0%** | **50.0% $\pm$ 11.2%** | 0.432 | 0.545 | 60.0% | 40.0% | 50.0% | 0.000 | TP=12, FP=12, TN=8, FN=8 |
| **Logistic Regression (L2 / Ridge)** | **50.0%** | **50.0% $\pm$ 11.2%** | 0.423 | 0.545 | 60.0% | 40.0% | 50.0% | 0.000 | TP=12, FP=12, TN=8, FN=8 |
| **ElasticNet Logistic Regression** | **50.0%** | **50.0% $\pm$ 11.2%** | 0.438 | 0.545 | 60.0% | 40.0% | 50.0% | 0.000 | TP=12, FP=12, TN=8, FN=8 |
| **Multi-Layer Perceptron (MLP)** | **50.0%** | **50.0% $\pm$ 13.7%** | 0.500 | 0.565 | 65.0% | 35.0% | 50.0% | 0.000 | TP=13, FP=13, TN=7, FN=7 |
| **Gaussian Naive Bayes** | **47.5%** | **47.5% $\pm$ 16.6%** | 0.432 | 0.533 | 60.0% | 35.0% | 48.0% | -0.052 | TP=12, FP=13, TN=7, FN=8 |
| **Extra Trees Classifier** | **47.5%** | **47.5% $\pm$ 16.6%** | 0.478 | 0.488 | 50.0% | 45.0% | 47.6% | -0.050 | TP=10, FP=11, TN=9, FN=10 |
| **Ridge Classifier** | **47.5%** | **47.5% $\pm$ 14.6%** | 0.425 | 0.533 | 60.0% | 35.0% | 48.0% | -0.052 | TP=12, FP=13, TN=7, FN=8 |
| **RBF Kernel SVM** | **45.0%** | **45.0% $\pm$ 12.8%** | **0.610** | 0.522 | 60.0% | 30.0% | 46.2% | -0.105 | TP=12, FP=14, TN=6, FN=8 |
| **Gradient Boosting Classifier** | **45.0%** | **45.0% $\pm$ 18.7%** | 0.500 | 0.500 | 55.0% | 35.0% | 45.8% | -0.102 | TP=11, FP=13, TN=7, FN=9 |
| **XGBoost Classifier** | **45.0%** | **45.0% $\pm$ 20.3%** | 0.481 | 0.476 | 50.0% | 40.0% | 45.5% | -0.101 | TP=10, FP=12, TN=8, FN=10 |
| **Stacking Classifier** | **42.5%** | **42.5% $\pm$ 12.8%** | 0.375 | 0.378 | 35.0% | 50.0% | 41.2% | -0.152 | TP=7, FP=10, TN=10, FN=13 |
| **HistGradientBoosting** | **40.0%** | **40.0% $\pm$ 21.5%** | 0.422 | 0.400 | 40.0% | 40.0% | 40.0% | -0.200 | TP=8, FP=12, TN=8, FN=12 |

---

### B. Independent 80/20 Holdout Test Evaluation

Evaluation on unseen 20% holdout test partition (8 patients: 4 Long, 4 Short):

| Model | Test Accuracy | Test ROC-AUC | Test F1-Score | Test Sensitivity | Test Specificity | Test Precision |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **Multi-Layer Perceptron (MLP)** | **62.5%** | 0.500 | **0.667** | **75.0%** | 50.0% | **60.0%** |
| **PCA (15) + Random Forest** | **50.0%** | **0.625** | 0.000 | 0.0% | **100.0%** | 0.0% |
| **RBF Kernel SVM** | **50.0%** | 0.375 | **0.500** | 50.0% | 50.0% | 50.0% |
| **K-Nearest Neighbors (KNN)** | **50.0%** | 0.406 | **0.500** | 50.0% | 50.0% | 50.0% |
| **HistGradientBoosting** | 37.5% | **0.562** | 0.000 | 0.0% | 75.0% | 0.0% |
| **Linear SVM** | 37.5% | 0.312 | 0.286 | 25.0% | 50.0% | 33.3% |
| **Extra Trees Classifier** | 37.5% | 0.375 | 0.286 | 25.0% | 50.0% | 33.3% |
| **Gaussian Naive Bayes** | 37.5% | 0.250 | 0.286 | 25.0% | 50.0% | 33.3% |
| **Random Forest Classifier** | 25.0% | 0.375 | 0.000 | 0.0% | 50.0% | 0.0% |
| **Logistic Regression (L1/L2)** | 25.0% | 0.312 | 0.000 | 0.0% | 50.0% | 0.0% |

---

## 4. Top 15 Ranked Radiomic Biomarkers

Ranked by ANOVA F-statistic and statistical significance ($p$-value):

| Rank | Radiomic Feature Name | ANOVA F-statistic | $p$-value | Significance |
| :---: | :--- | :---: | :---: | :---: |
| **1** | `X3D.Laws.features..E5.S5.R5.Layer.1` | **5.298** | **0.0269** | $p < 0.05$ (Statistically Significant) |
| **2** | `X3D.Laws.features..W5.E5.L5.Layer.1` | **5.109** | **0.0296** | $p < 0.05$ (Statistically Significant) |
| **3** | `X3D.Laws.features..S5.S5.R5.Layer.1` | **4.081** | **0.0505** | Borderline Significant |
| **4** | `X3D.Laws.features..E5.S5.W5.Layer.1` | **3.713** | 0.0615 | Trend |
| **5** | `X8c_3D_Relative_Border_To_PleuralWall` | **3.494** | 0.0693 | Morphological Attachment |
| **6** | `X8b_3D_Relative_Border_To_Lung` | **3.474** | 0.0701 | Morphological Attachment |
| **7** | `X3D.Laws.features..L5.S5.W5.Layer.1` | **3.366** | 0.0744 | Trend |
| **8** | `X3D.Laws.features..S5.S5.W5.Layer.1` | **3.052** | 0.0887 | Trend |
| **9** | `avgLRE` (Long Run Emphasis) | **2.949** | 0.0941 | GLRLM Texture |
| **10** | `avgSRE` (Short Run Emphasis) | **2.937** | 0.0947 | GLRLM Texture |
| **11** | `Elliptic.Fit` | **2.890** | 0.0973 | Shape Regularity |
| **12** | `X3D.Laws.features..R5.S5.L5.Layer.1` | **2.619** | 0.1139 | Trend |
| **13** | `IsAttached` | **2.312** | 0.1367 | Anatomical Attachment |
| **14** | `X8d_3D_Ratio_Free_To_Attached` | **2.162** | 0.1497 | Ratio |
| **15** | `X3D.Laws.features..S5.L5.W5.Layer.1` | **2.103** | 0.1552 | Texture Energy |

---

## 5. Folder Structure & Files

```
result/
├── README.md                      # This comprehensive documentation report
├── model_metrics_comparison.csv    # Full spreadsheet comparing all metrics across models
├── top_radiomic_biomarkers.csv     # Ranked table of top radiomic features
├── model_benchmark_results.json    # Machine-readable JSON containing all metrics
└── trained_models/                 # Serialized production-ready model pipelines (.joblib)
    ├── random_forest_classifier.joblib
    ├── support_vector_classifier_rbf_kernel_svm.joblib
    ├── support_vector_classifier_linear_svm.joblib
    ├── logistic_regression_l1___lasso.joblib
    ├── logistic_regression_l2___ridge.joblib
    ├── elasticnet_logistic_regression.joblib
    ├── ridge_classifier.joblib
    ├── xgboost_classifier.joblib
    ├── gradient_boosting_classifier.joblib
    ├── histgradientboosting_classifier.joblib
    ├── extra_trees_classifier.joblib
    ├── k_nearest_neighbors_knn.joblib
    ├── gaussian_naive_bayes.joblib
    ├── multi_layer_perceptron_neural_network_mlp.joblib
    ├── pca_15_comp_+_random_forest.joblib
    ├── pca_10_comp_+_linear_svm.joblib
    ├── pca_10_comp_+_logistic_regression.joblib
    ├── voting_ensemble_hard_soft_hybrid.joblib
    └── stacking_ensemble_meta_ridge.joblib
```

---

## 6. How to Load and Use a Model

In Python:
```python
import joblib
import pandas as pd

# 1. Load desired model pipeline (includes scaler + feature selector/PCA + classifier)
model = joblib.load("result/trained_models/random_forest_classifier.joblib")

# 2. Prepare patient features (223 radiomic features)
# new_patient_features = df.drop(columns=['RID', 'survival_label'])

# 3. Predict survival class (1 = Long Survival, 0 = Short Survival)
# prediction = model.predict(new_patient_features)
# probability = model.predict_proba(new_patient_features)[:, 1]
```
