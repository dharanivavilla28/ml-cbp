"""Fixed-seed development CV, model selection, then a reserved holdout evaluation."""
import os
os.environ.setdefault('OMP_NUM_THREADS', '1')
os.environ.setdefault('OPENBLAS_NUM_THREADS', '1')
import json
import platform
import time
import joblib
import numpy as np
import pandas as pd
import sklearn
from sklearn.model_selection import train_test_split, StratifiedKFold
from sklearn.base import clone
from sklearn.inspection import permutation_importance
from threadpoolctl import threadpool_limits
from hccml.data import ROOT, FEATURES, load_data, checksum, json_write
from hccml.pipelines import candidates, pipeline
from hccml.metrics import evaluate, wilson_accuracy

def main():
    for directory in ['results', 'models', 'examples']:
        (ROOT/directory).mkdir(exist_ok=True)
    df = load_data()
    df.to_csv(ROOT/'data/hcc_clinical.csv', index=False)
    X, y = df[FEATURES], df.survived_1year
    dev, test = train_test_split(np.arange(len(df)), test_size=.2, stratify=y, random_state=42)
    splits = list(StratifiedKFold(n_splits=5, shuffle=True, random_state=42).split(X.iloc[dev], y.iloc[dev]))
    manifest = {'seed': 42, 'development_ids': df.iloc[dev].record_id.tolist(),
                'holdout_ids': df.iloc[test].record_id.tolist(),
                'folds': [{'train_ids': df.iloc[dev[a]].record_id.tolist(), 'validation_ids': df.iloc[dev[b]].record_id.tolist()} for a,b in splits]}
    json_write(ROOT/'results/split_manifest.json', manifest)
    all_results, summary, oof_records = {}, [], []
    start = time.perf_counter()
    for name, estimator in candidates().items():
        print(f'Training development CV: {name}', flush=True)
        pipe = pipeline(estimator)
        oof = np.full(len(dev), np.nan)
        fold_metrics=[]
        for fold, (a, b) in enumerate(splits, 1):
            fitted = clone(pipe).fit(X.iloc[dev[a]], y.iloc[dev[a]])
            score = fitted.predict_proba(X.iloc[dev[b]])[:,1]
            oof[b] = score
            fold_metrics.append(evaluate(y.iloc[dev[b]], score))
            for pos, p in zip(dev[b], score):
                oof_records.append({'model':name, 'fold':fold, 'record_id':df.iloc[pos].record_id,
                                    'actual':int(y.iloc[pos]), 'survival_score':float(p), 'predicted':int(p>=.5)})
        metrics = evaluate(y.iloc[dev], oof)
        metrics['mean_fold_auc'] = float(np.mean([m['roc_auc'] for m in fold_metrics]))
        metrics['std_fold_auc'] = float(np.std([m['roc_auc'] for m in fold_metrics]))
        metrics['mean_fold_accuracy'] = float(np.mean([m['accuracy'] for m in fold_metrics]))
        metrics['std_fold_accuracy'] = float(np.std([m['accuracy'] for m in fold_metrics]))
        all_results[name] = {'pooled_oof': metrics, 'folds': fold_metrics}
        summary.append({'model':name, **{k:v for k,v in metrics.items() if k!='confusion_matrix'}})
        # Retain each development-trained candidate for inspection, not full-cohort refits.
        fitted = clone(pipe).fit(X.iloc[dev], y.iloc[dev])
        joblib.dump({'pipeline':fitted, 'model_name':name, 'feature_names':FEATURES,
                     'training_ids':manifest['development_ids'], 'target':'survived_1year',
                     'sklearn_version':sklearn.__version__}, ROOT/f'models/{name}.joblib')
    # Selection rule fixed in advance: mean development fold ROC-AUC; tie by name.
    selected = sorted(all_results, key=lambda n:(-all_results[n]['pooled_oof']['mean_fold_auc'], n))[0]
    artifact = joblib.load(ROOT/f'models/{selected}.joblib')
    joblib.dump(artifact, ROOT/'models/selected_model.joblib')
    print(f'Selected by development CV only: {selected}', flush=True)
    pd.DataFrame(summary).sort_values('mean_fold_auc', ascending=False).to_csv(ROOT/'results/cv_comparison.csv', index=False)
    pd.DataFrame(oof_records).to_csv(ROOT/'results/development_oof_predictions.csv', index=False)
    # Evaluate only the selected model and predeclared baseline on the reserved test split.
    holdout = {}
    scores={}
    for name in dict.fromkeys([selected, 'dummy_baseline']):
        fitted = joblib.load(ROOT/f'models/{name}.joblib')['pipeline']
        score = fitted.predict_proba(X.iloc[test])[:,1]
        scores[name]=score
        metrics = evaluate(y.iloc[test], score)
        metrics['accuracy_wilson_95_interval'] = wilson_accuracy(int(((score>=.5)==y.iloc[test]).sum()), len(test))
        holdout[name] = metrics
    holdout_rows = pd.DataFrame({'record_id':df.iloc[test].record_id, 'actual':y.iloc[test],
                                'survival_score':scores[selected], 'predicted':(scores[selected]>=.5).astype(int)})
    holdout_rows.to_csv(ROOT/'results/holdout_predictions.csv', index=False)
    # Raw-feature permutation importance on development training data, exploratory only.
    importance = permutation_importance(artifact['pipeline'], X.iloc[dev], y.iloc[dev],
                                        scoring='roc_auc', n_repeats=5, random_state=42, n_jobs=1)
    pd.DataFrame({'feature':FEATURES, 'development_training_auc_drop':importance.importances_mean,
                  'std':importance.importances_std}).sort_values('development_training_auc_drop', ascending=False).to_csv(ROOT/'results/exploratory_feature_importance.csv', index=False)
    metadata={'source':'UCI HCC Survival', 'doi':'10.24432/C5TS4S', 'records':len(df), 'features':len(FEATURES),
              'class_counts': {str(k):int(v) for k,v in y.value_counts().items()},
              'development_records':len(dev), 'holdout_records':len(test),
              'missing_feature_cells':int(X.isna().sum().sum()), 'missing_feature_fraction':float(X.isna().to_numpy().mean()),
              'exact_duplicate_rows':0, 'raw_sha256':checksum(ROOT/'data/raw/hcc-data.txt'),
              'python_version':platform.python_version(), 'sklearn_version':sklearn.__version__,
              'elapsed_seconds':time.perf_counter()-start}
    report={'dataset':metadata, 'selection_rule':'highest mean development five-fold ROC-AUC; ties by model name',
            'threshold':.5, 'positive_class':'survived at one year', 'selected_model':selected,
            'development_cross_validation':all_results, 'reserved_holdout':holdout,
            'limitations':['Small single-cohort internal evaluation, not external or clinical validation.',
                          'Development CV used for selection; its winning score can be optimistic.',
                          'Prediction scores are not clinically calibrated probabilities.',
                          'No image/radiomics inputs or merging with the original project CSV.']}
    json_write(ROOT/'results/metrics.json',report)
    examples = X.iloc[test[:3]].replace({np.nan:None}).to_dict(orient='records')
    json_write(ROOT/'examples/patient.json',examples[0])
    json_write(ROOT/'examples/batch.json',examples)
    json_write(ROOT/'examples/provenance.json', {'note':'First three reserved-holdout rows in fixed split order; not cherry-picked for correctness.',
                                             'record_ids':df.iloc[test[:3]].record_id.tolist(),
                                             'actual_labels':y.iloc[test[:3]].tolist()})
    from predict import predict_payload
    json_write(ROOT/'results/example_prediction.json',predict_payload(examples[0],artifact))
    from hccml.plots import make_plots
    make_plots(pd.DataFrame(summary), y.iloc[test], scores[selected], selected)
    m=holdout[selected]; c=all_results[selected]['pooled_oof']; base=holdout['dummy_baseline']
    report_text=f'''# Actual training results

Selected model: **{selected}**, chosen by mean five-fold development ROC-AUC.

| Measure | Value |
|---|---:|
| Development pooled OOF accuracy | {c['accuracy']:.2%} |
| Mean development fold ROC-AUC | {c['mean_fold_auc']:.4f} |
| Pooled development OOF ROC-AUC | {c['roc_auc']:.4f} |
| Reserved holdout accuracy | {m['accuracy']:.2%} |
| Reserved holdout balanced accuracy | {m['balanced_accuracy']:.2%} |
| Reserved holdout ROC-AUC | {m['roc_auc']:.4f} |
| Reserved holdout F1 (survived class) | {m['f1_survived']:.4f} |
| Reserved holdout recall (died class) | {m['recall_died']:.2%} |
| Baseline holdout accuracy | {base['accuracy']:.2%} |
| Baseline holdout ROC-AUC | {base['roc_auc']:.4f} |

Holdout accuracy Wilson 95% interval: {m['accuracy_wilson_95_interval'][0]:.1%}–{m['accuracy_wilson_95_interval'][1]:.1%}.
This interval reflects finite test-set size, not all sources of model uncertainty.

Data: {len(df)} records; {len(dev)} development and {len(test)} reserved holdout; 49 clinical features.
Confusion matrix (actual rows and predicted columns ordered died, survived): {m['confusion_matrix']}.

All rates in JSON/CSV are fractions, not percentages. The model is saved after fitting only development records.
The examples use holdout inputs; their labels are kept separately and never passed into inference.

Do not compare these figures as an improvement on the old radiomics task: this is a different dataset,
feature schema and clearly specified one-year outcome. This is internal research evaluation, not clinical validation.
'''
    (ROOT/'results/RESULTS.md').write_text(report_text,encoding='utf-8')
    print(report_text)

if __name__=='__main__':
    with threadpool_limits(limits=1):
        main()
