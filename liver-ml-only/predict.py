"""Run prediction on JSON inputs using the development-trained model."""
import argparse
import json
import joblib
from hccml.data import ROOT, input_frame

def predict_payload(payload, artifact=None):
    artifact = artifact or joblib.load(ROOT / 'models/selected_model.joblib')
    X, notes = input_frame(payload)
    scores = artifact['pipeline'].predict_proba(X)[:, 1]
    return [{'prediction': 'survived_at_1year' if p >= .5 else 'died_within_1year',
             'predicted_class': int(p >= .5), 'survival_score': float(p), 'death_score': float(1-p),
             'model': artifact['model_name'], 'note': note,
             'research_only': True} for p, note in zip(scores, notes)]

if __name__ == '__main__':
    ap = argparse.ArgumentParser()
    ap.add_argument('--input', required=True, help='JSON object or list of objects; see examples/')
    ap.add_argument('--output', help='Optional output JSON path')
    args = ap.parse_args()
    try:
        with open(args.input, encoding='utf-8') as f:
            result = predict_payload(json.load(f))
        output = json.dumps(result, indent=2, allow_nan=False)
        print(output)
        if args.output:
            with open(args.output, 'w', encoding='utf-8') as f: f.write(output+'\n')
    except (ValueError, FileNotFoundError, json.JSONDecodeError) as e:
        ap.exit(2, f'Input error: {e}\n')
