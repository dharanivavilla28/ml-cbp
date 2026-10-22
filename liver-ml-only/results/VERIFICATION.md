# Verification performed

- Downloaded original UCI source ZIP; preserved source bytes and recorded checksums.
- Parsed and validated 165 records and 49 features plus target; no exact duplicate rows or feature vectors detected.
- Executed train.py successfully with Python 3.12.14 and scikit-learn 1.8.0. Original console output: training_log.txt.
- Trained eight ML candidates and one dummy baseline with fixed five-fold development CV.
- Selected Random Forest using development mean fold AUC only; evaluated it and the predeclared baseline on the reserved holdout.
- Five automated tests passed: split/fold separation, saved-model reproduction of holdout scores and metrics, selection-rule consistency, invalid input rejection, and batch/single/missing-value inference.
- Executed the single-patient prediction CLI successfully and checked show_metrics.py output.
- Inspected generated comparison and holdout plots for readable labels and correct plotted metrics.

Not performed: Windows execution, external-cohort validation, clinical validation, frontend integration, CT feature extraction or a deployment test. Those are not claimed by this package.
