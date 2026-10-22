# Actual training results

Selected model: **random_forest**, chosen by mean five-fold development ROC-AUC.

| Measure | Value |
|---|---:|
| Development pooled OOF accuracy | 72.73% |
| Mean development fold ROC-AUC | 0.8014 |
| Pooled development OOF ROC-AUC | 0.7827 |
| Reserved holdout accuracy | 81.82% |
| Reserved holdout balanced accuracy | 80.96% |
| Reserved holdout ROC-AUC | 0.8538 |
| Reserved holdout F1 (survived class) | 0.8500 |
| Reserved holdout recall (died class) | 76.92% |
| Baseline holdout accuracy | 60.61% |
| Baseline holdout ROC-AUC | 0.5000 |

Holdout accuracy Wilson 95% interval: 65.6%–91.4%.
This interval reflects finite test-set size, not all sources of model uncertainty.

Data: 165 records; 132 development and 33 reserved holdout; 49 clinical features.
Confusion matrix (actual rows and predicted columns ordered died, survived): [[10, 3], [3, 17]].

All rates in JSON/CSV are fractions, not percentages. The model is saved after fitting only development records.
The examples use holdout inputs; their labels are kept separately and never passed into inference.

Do not compare these figures as an improvement on the old radiomics task: this is a different dataset,
feature schema and clearly specified one-year outcome. This is internal research evaluation, not clinical validation.
