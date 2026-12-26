import sys
import unittest
from pathlib import Path
from fastapi.testclient import TestClient

ROOT = Path(__file__).resolve().parent.parent
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))

from backend.main import app

class BackendIntegrationTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.client = TestClient(app)

    def test_health_check(self):
        resp = self.client.get("/api/health")
        self.assertEqual(resp.status_code, 200)
        data = resp.json()
        self.assertEqual(data["status"], "healthy")
        self.assertIn("modules", data)
        self.assertEqual(data["modules"]["clinical_prediction"]["status"], "ready")
        self.assertEqual(data["modules"]["clinical_prediction"]["features_count"], 49)

    def test_cases_list(self):
        resp = self.client.get("/api/cases")
        self.assertEqual(resp.status_code, 200)
        data = resp.json()
        self.assertIsInstance(data, list)
        self.assertGreater(len(data), 0)
        first_case = data[0]["case_id"]
        
        # Test case details
        resp_dt = self.client.get(f"/api/cases/{first_case}")
        self.assertEqual(resp_dt.status_code, 200)
        dt = resp_dt.json()
        self.assertIn("metrics", dt)
        self.assertIn("metadata", dt)

    def test_clinical_model_info(self):
        resp = self.client.get("/api/clinical/model-info")
        self.assertEqual(resp.status_code, 200)
        info = resp.json()
        self.assertEqual(info["model_name"], "random_forest")
        self.assertEqual(info["total_records"], 165)
        self.assertEqual(info["development_records"], 132)
        self.assertEqual(info["holdout_records"], 33)
        self.assertEqual(info["total_features"], 49)
        self.assertAlmostEqual(info["mean_cv_roc_auc"], 0.8014, places=3)
        self.assertAlmostEqual(info["holdout_roc_auc"], 0.8538, places=3)
        self.assertAlmostEqual(info["holdout_accuracy"], 81.82, places=1)

    def test_clinical_schema(self):
        resp = self.client.get("/api/clinical/schema")
        self.assertEqual(resp.status_code, 200)
        schema = resp.json()
        self.assertEqual(len(schema), 49)
        names = [f["name"] for f in schema]
        self.assertIn("age", names)
        self.assertIn("gender", names)
        self.assertIn("ferritin", names)
        self.assertIn("performance_status", names)

    def test_clinical_evaluation_data(self):
        resp = self.client.get("/api/clinical/evaluation")
        self.assertEqual(resp.status_code, 200)
        data = resp.json()
        self.assertIn("cv_comparison", data)
        self.assertIn("feature_importance", data)
        self.assertIn("confusion_matrices", data)
        self.assertIn("dataset_composition", data)
        
        # Verify candidate models
        models = [m["model"] for m in data["cv_comparison"]]
        self.assertIn("random_forest", models)
        self.assertIn("dummy_baseline", models)
        
        # Verify holdout confusion matrix
        cm = data["confusion_matrices"]["holdout"]["matrix"]
        self.assertEqual(cm, [[10, 3], [3, 17]])

    def test_clinical_example_patient(self):
        resp = self.client.get("/api/clinical/example-patient")
        self.assertEqual(resp.status_code, 200)
        patient = resp.json()
        self.assertEqual(len(patient), 49)
        self.assertEqual(patient["age"], 71)

    def test_clinical_predict_example_patient(self):
        patient_resp = self.client.get("/api/clinical/example-patient")
        patient = patient_resp.json()
        
        pred_resp = self.client.post("/api/clinical/predict", json=patient)
        self.assertEqual(pred_resp.status_code, 200)
        results = pred_resp.json()
        self.assertIsInstance(results, list)
        self.assertEqual(len(results), 1)
        r = results[0]
        self.assertIn("survival_score", r)
        self.assertIn("death_score", r)
        self.assertAlmostEqual(r["survival_score"] + r["death_score"], 1.0, places=4)
        self.assertEqual(r["model"], "random_forest")
        self.assertTrue(r["research_only"])

    def test_clinical_predict_validation_errors(self):
        # 1. Target label injected -> should be rejected
        resp1 = self.client.post("/api/clinical/predict", json={"survived_1year": 1, "age": 50})
        self.assertEqual(resp1.status_code, 400)

        # 2. Unknown field -> should be rejected
        resp2 = self.client.post("/api/clinical/predict", json={"unknown_biomarker": 12.5, "age": 50})
        self.assertEqual(resp2.status_code, 400)

        # 3. Bad categorical value -> should be rejected (gender must be 0 or 1)
        resp3 = self.client.post("/api/clinical/predict", json={"gender": 99, "age": 50})
        self.assertEqual(resp3.status_code, 400)

        # 4. Negative value on numeric field -> should be rejected
        resp4 = self.client.post("/api/clinical/predict", json={"age": -10, "gender": 1})
        self.assertEqual(resp4.status_code, 400)

        # 5. Fewer than 5 features -> should be rejected
        resp5 = self.client.post("/api/clinical/predict", json={"age": 60, "gender": 1, "smoking": 0, "cirrhosis": 1})
        self.assertEqual(resp5.status_code, 400)

if __name__ == "__main__":
    unittest.main()
