import json
import unittest
from pathlib import Path
import sys

_LIVER_ML_DIR = Path(__file__).resolve().parent.parent
if str(_LIVER_ML_DIR) not in sys.path:
    sys.path.insert(0, str(_LIVER_ML_DIR))

import joblib
import numpy as np
import pandas as pd
from hccml.data import ROOT, FEATURES, load_data, input_frame
from hccml.metrics import evaluate
from predict import predict_payload

class WorkflowTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.report=json.loads((ROOT/'results/metrics.json').read_text())
        cls.split=json.loads((ROOT/'results/split_manifest.json').read_text())
        cls.artifact=joblib.load(ROOT/'models/selected_model.joblib')

    def test_no_holdout_in_training_or_cv(self):
        dev=set(self.split['development_ids']); test=set(self.split['holdout_ids'])
        self.assertFalse(dev & test)
        self.assertEqual(len(dev|test),165)
        self.assertEqual(set(self.artifact['training_ids']),dev)
        seen=[]
        for fold in self.split['folds']:
            a=set(fold['train_ids']);b=set(fold['validation_ids'])
            self.assertFalse(a&b);self.assertEqual(a|b,dev)
            self.assertFalse((a|b)&test);seen+=list(b)
        self.assertEqual(len(seen),len(set(seen)))
        self.assertEqual(set(seen),dev)

    def test_reload_reproduces_holdout_scores_and_metrics(self):
        df=load_data().set_index('record_id')
        saved=pd.read_csv(ROOT/'results/holdout_predictions.csv')
        X=df.loc[saved.record_id,FEATURES]
        score=self.artifact['pipeline'].predict_proba(X)[:,1]
        np.testing.assert_allclose(score,saved.survival_score,atol=1e-12)
        metrics=evaluate(saved.actual,score)
        expected=self.report['reserved_holdout'][self.report['selected_model']]
        for key,value in metrics.items():
            if isinstance(value,float):self.assertAlmostEqual(value,expected[key],places=12)
            else:self.assertEqual(value,expected[key])

    def test_selection_uses_development_only(self):
        cv=self.report['development_cross_validation']
        selected=sorted(cv,key=lambda n:(-cv[n]['pooled_oof']['mean_fold_auc'],n))[0]
        self.assertEqual(selected,self.report['selected_model'])

    def test_labels_and_bad_inputs_rejected(self):
        for payload in [{'survived_1year':1}, {'age':float('inf')}, {'gender':3}, {}, []]:
            with self.assertRaises(ValueError):input_frame(payload)

    def test_batch_matches_single_and_missing_values_supported(self):
        batch=json.loads((ROOT/'examples/batch.json').read_text())
        outputs=predict_payload(batch,self.artifact)
        for row,result in zip(batch,outputs):
            self.assertAlmostEqual(result['survival_score'],predict_payload(row,self.artifact)[0]['survival_score'])
            self.assertAlmostEqual(result['survival_score']+result['death_score'],1)
        altered=dict(batch[0]);altered['age']=None
        self.assertTrue(np.isfinite(predict_payload(altered,self.artifact)[0]['survival_score']))

if __name__=='__main__':unittest.main()
