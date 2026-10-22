# Liver ML Only — start here

This is a separate ML replacement module for the liver project: clinical HCC one-year survival classification. No frontend, Node.js, FastAPI server, CT processing or 3D models are required. Trained models and measured results are already included.

## Windows setup

Extract the ZIP. Open the inner `liver-ml-only` folder in File Explorer, click the address bar, type `powershell` and press Enter. This opens PowerShell in the correct folder.

Check Python:

```powershell
py -3.12 --version
```

If it says “No suitable Python runtime found,” install Python 3.12:

```powershell
winget install --exact --id Python.Python.3.12 --source winget
```

Close and reopen PowerShell in the project folder after installation. Then:

```powershell
py -3.12 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
```

This environment is separate from your old project. Use the pinned dependencies to load the provided models. Internet is required for initial dependency installation; the data and trained model demo work offline afterward.

## 1. Show model accuracy and all comparison metrics

```powershell
.\.venv\Scripts\python.exe show_metrics.py
```

To view the model table in Excel:

```powershell
Invoke-Item .\results\cv_comparison.csv
```

To see the graphs:

```powershell
Invoke-Item .\results\cv_comparison.png
Invoke-Item .\results\holdout_evaluation.png
```

## 2. Run one prediction

```powershell
.\.venv\Scripts\python.exe predict.py --input examples\patient.json
```

This uses an actual held-out record's inputs. Its true label is stored separately in `examples/provenance.json`; the model does not receive that label.

The output gives the predicted class, survival score, death score, selected model and missing-feature note. A survival score is not the model's overall accuracy or a clinically calibrated forecast.

## 3. Predict a batch

```powershell
.\.venv\Scripts\python.exe predict.py --input examples\batch.json --output results\my_predictions.json
```

## 4. Try your own input

Copy `examples/patient.json` to `examples/my_patient.json`, then edit the numbers using `data/feature_schema.csv`. Keep units consistent with the source dataset. Use `null` for unknown values; do not guess clinical measurements.

```powershell
Copy-Item examples\patient.json examples\my_patient.json
notepad examples\my_patient.json
.\.venv\Scripts\python.exe predict.py --input examples\my_patient.json
```

Only feature names are accepted. Do not include `record_id` or `survived_1year`. Binary values use 0/1; gender uses 0=female and 1=male. The three ordinal fields have separate allowed values in the schema. Partial records are imputed, but heavy missingness makes their results particularly uncertain. The minimum-five-input guard is a software rule, not a clinical threshold.

For illustration, these are a few valid field/value formats, NOT a complete patient example:

```json
{"age": 67, "gender": 1, "cirrhosis": 1, "inr": 1.53, "afp": 95.0}
```

Use the included fuller patient example for the presentation.

## 5. Retrain all candidates

```powershell
.\.venv\Scripts\python.exe train.py
```

This regenerates models, example files and results using the same bundled data, fixed split and predefined candidates. It overwrites those generated files. There is no need to train before running the included demo. No grid search or repeated seed search is performed to chase a higher test score.

## 6. Verify model loading, metrics and split isolation

```powershell
.\.venv\Scripts\python.exe -m unittest discover -s tests -v
```

The Python workflow was run in Python 3.12 on Linux. The Windows commands and launcher are supplied for your environment, but were not executed on Windows here.

## Files to show during your presentation

| File | What it proves |
|---|---|
| `train.py` | Actual training, CV selection and test evaluation code |
| `hccml/pipelines.py` | Model choices and fold-fitted preprocessing |
| `results/RESULTS.md` | Headline results from the completed run |
| `results/cv_comparison.csv` | Every candidate's development metrics |
| `results/metrics.json` | Detailed metrics, folds, confusion matrices and provenance |
| `results/holdout_predictions.csv` | Individual held-out predictions and labels |
| `results/split_manifest.json` | Exact split and fold membership |
| `models/selected_model.joblib` | Selected fitted preprocessing + classifier |
| `data/hcc_clinical.csv` | Named-column version of the downloaded clinical data |
| `data/raw/` | Original source files and ZIP |
| `PRESENTATION_GUIDE.md` | Simple explanation and questions |

Only load joblib artifacts from a trusted source; these are Python serialized objects.
