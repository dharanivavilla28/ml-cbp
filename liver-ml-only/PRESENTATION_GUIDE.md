# Explain the ML module simply

## Opening: 30 seconds

“This module predicts a one-year survival category from clinical features for hepatocellular carcinoma. We integrated a documented public dataset, compared eight machine-learning algorithms against a baseline, and selected the model using five-fold cross-validation on development data. We then evaluated the selected model on a separate reserved test set. The package includes the trained models, predictions, metrics and reproducible code.”

## The actual numbers to say

The selected Random Forest achieved **81.82% reserved-test accuracy**, compared with **60.61% for the baseline**, and **0.8538 test ROC-AUC**. Its development cross-validation accuracy, calculated from out-of-fold predictions, was **72.73%**. These figures describe different evaluation sets; do not call all of them training accuracy.

The test result is 27 correct predictions out of 33. The accuracy uncertainty interval is wide: approximately 65.6%–91.4%. The result is promising for a demonstration, but remains a small internal evaluation, not proof of clinical reliability.

## Explain the flow

1. The raw file supplies clinical inputs and a documented binary outcome.
2. We separate the outcome and record ID from the features.
3. We reserve 20% of records for final testing before training preprocessing or selecting models.
4. On the remaining 80%, we run five stratified folds for each candidate. Stratification approximately preserves the class proportions.
5. Within each fold, numerical missing values are filled using training medians; numerical inputs are robust-scaled. Categorical missing values use training modes, followed by one-hot encoding.
6. We compare mean validation ROC-AUC. Random Forest wins under the declared selection rule.
7. We fit that model on development records and evaluate the reserved test records once under the fixed workflow.
8. We save the fitted preprocessing with the classifier so inference applies the same transformations.

There are nine configurations including the baseline, not 19. The eight ML candidates are logistic regression, Random Forest, Extra Trees, gradient boosting, histogram gradient boosting, RBF SVM, KNN and Gaussian Naive Bayes.

## Explain Random Forest

“Random Forest combines many decision trees. Each tree learns patterns from training data with randomized sampling and feature choices. Combining their outputs reduces reliance on one tree. We also restrict leaf size and use balanced class weights in this implementation.”

The implementation uses 300 trees. Parameters were fixed before test evaluation. We did not keep changing the random split until accuracy looked good.

## Explain the metrics

| Metric | Meaning in this package |
|---|---|
| Accuracy | Fraction of correct died/survived classifications |
| Balanced accuracy | Average recall for the two classes |
| ROC-AUC | Ability of scores to rank survival-positive records above negative records |
| Precision | Fraction of predicted survivors who are labelled survivors |
| Recall, survived | Fraction of labelled survivors identified correctly |
| Recall, died | Fraction of labelled deaths identified correctly |
| F1 | Balance of precision and recall for the survived class |
| Brier score | Squared error of survival scores against binary outcomes; lower is better |

Positive class is **survived at one year**, not death. The test confusion matrix contains 10 correctly identified deaths, 17 correctly identified survivors, 3 deaths predicted survived and 3 survivors predicted died.

The saved JSON also distinguishes mean fold AUC (0.8014 for the selected model) from pooled development out-of-fold AUC (0.7827). Both are legitimate but different calculations. The selected model's CV estimate is affected by model selection; final test evaluation is the separate check.

## Live demonstration: commands in order

After setup from START_HERE.md, run:

```powershell
.\.venv\Scripts\python.exe show_metrics.py
.\.venv\Scripts\python.exe predict.py --input examples\patient.json
Invoke-Item .\results\holdout_evaluation.png
```

Say: “This example's survival score is about 0.711, and the predicted class is survived at one year. That score belongs to one record. The 81.82% accuracy is the fraction correct across the reserved test set.”

The example is the first held-out record in fixed split order, not selected because its prediction looks good. It was excluded from fitting the delivered model.

Next, open `train.py`, `hccml/pipelines.py` and `results/cv_comparison.csv` if asked to show the implementation or the comparison.

## Questions and answers

**Is this the same as our original imaging module?**

“No. This is a separate clinical prediction module with a defined outcome and a verified source. It can support the project, but it is not currently connected to CT feature extraction or the old frontend.”

**How much data did you use?**

“The integrated dataset has 165 records and 49 input features. We use 132 for development and 33 for reserved testing.” Do not call feature values independent patients.

**Why not add all liver datasets together?**

“Different datasets can represent different diseases, measurements and outcome definitions. We need compatible schemas and labels before merging. Here we used one coherent dataset.”

**Does this predict exactly how long someone will live?**

“No. It classifies a one-year outcome. It does not estimate survival time or treatment effects.”

**Why is test accuracy higher than cross-validation accuracy?**

“Different records fall in the test split. With limited data, performance varies substantially across splits. We report both rather than choosing whichever number is larger.”

**What does feature importance mean?**

“The included exploratory report measures how shuffling an input changes training-data AUC for the selected model. It is descriptive and can be optimistic; it is not a causal explanation or an independently validated biomarker ranking.”

**What remains?**

“An independent external cohort, resolution of source-unit ambiguities, clinical review of available-at-prediction-time inputs, probability calibration, and prospective evaluation.”

## Closing

“We now have an executable ML module with public-data provenance, a reproducible comparison, saved artifacts and held-out predictions. The main next step is independent validation before any practical use.”
