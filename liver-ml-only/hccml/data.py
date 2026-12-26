from pathlib import Path
import hashlib
import json
import numpy as np
import pandas as pd

ROOT = Path(__file__).resolve().parents[1]
FEATURES = '''gender symptoms alcohol hbsag hbeag hbcab hcvab cirrhosis endemic smoking diabetes obesity hemochromatosis hypertension renal_insufficiency hiv nash varices splenomegaly portal_hypertension portal_vein_thrombosis metastasis hallmark age alcohol_grams_day smoking_packs_year performance_status encephalopathy ascites inr afp hemoglobin mcv leukocytes platelets albumin total_bilirubin alt ast ggt alp total_proteins creatinine nodules major_dimension direct_bilirubin iron oxygen_saturation ferritin'''.split()
BINARY = FEATURES[:23]
ORDINAL = ['performance_status', 'encephalopathy', 'ascites']
CATEGORICAL = BINARY + ORDINAL
NUMERIC = [x for x in FEATURES if x not in CATEGORICAL]
ALLOWED = {k: [0, 1] for k in BINARY}
ALLOWED.update(performance_status=[0, 1, 2, 3, 4], encephalopathy=[1, 2, 3], ascites=[1, 2, 3])

def load_data():
    path = ROOT / 'data/raw/hcc-data.txt'
    frame = pd.read_csv(path, header=None, na_values='?')
    if frame.shape != (165, 50):
        raise ValueError(f'Unexpected source shape {frame.shape}; review schema before training.')
    frame.columns = FEATURES + ['survived_1year']
    if frame.duplicated().any() or frame[FEATURES].duplicated().any():
        raise ValueError('Duplicate rows/features detected: review grouping before splitting.')
    if frame.survived_1year.isna().any() or set(frame.survived_1year) != {0, 1}:
        raise ValueError('Invalid target')
    for key, choices in ALLOWED.items():
        if not frame[key].dropna().isin(choices).all():
            raise ValueError(f'Unexpected category: {key}')
    if not np.isfinite(frame.fillna(0).to_numpy()).all():
        raise ValueError('Infinite source values')
    frame.insert(0, 'record_id', [f'HCC-{i+1:03d}' for i in range(len(frame))])
    return frame

def checksum(path):
    return hashlib.sha256(Path(path).read_bytes()).hexdigest()

def json_write(path, obj):
    Path(path).write_text(json.dumps(obj, indent=2, allow_nan=False), encoding='utf-8')

def input_frame(payload):
    records = payload if isinstance(payload, list) else [payload]
    if not records or not all(isinstance(r, dict) for r in records):
        raise ValueError('Input must be an object or nonempty list of feature objects.')
    warnings = []
    for i, row in enumerate(records):
        unknown = set(row) - set(FEATURES)
        if unknown:
            raise ValueError(f'Unknown fields in row {i}: {sorted(unknown)}. Do not include labels or IDs.')
        for k, v in row.items():
            if v is None:
                continue
            if isinstance(v, bool) or not isinstance(v, (int, float)) or not np.isfinite(v):
                raise ValueError(f'{k}: use a finite number or null')
            if k in ALLOWED and v not in ALLOWED[k]:
                raise ValueError(f'{k}: allowed values are {ALLOWED[k]}')
            if k in NUMERIC and v < 0:
                raise ValueError(f'{k}: negative inputs are not supported')
        known = sum(row.get(k) is not None for k in FEATURES)
        if known < 5:
            raise ValueError('Provide at least 5 observed features. This is an input guard, not clinical sufficiency.')
        warnings.append(f'{49-known}/49 features missing; training-fitted imputation used. Scores are not clinically calibrated.')
    return pd.DataFrame(records).reindex(columns=FEATURES).astype(float), warnings
