# Relationship to the original project

This package implements the ML role of the original project as an independent module. The model comparison, saved model and prediction capabilities are integrated here; the original project and frontend are not modified.

The original module uses radiomic columns and Long/Short labels. This package uses clinical features and a documented one-year endpoint. They cannot share the same model file or input schema.

Do not copy this model over the old `random_forest_classifier.joblib` and expect the old API to work. Its feature lookup would pass incompatible columns. Do not concatenate the two datasets or translate the old labels into one-year survival without verified evidence.

Future backend integration can import the inference function from this package:

```python
from predict import predict_payload
result = predict_payload({"age": 67, "gender": 1, "cirrhosis": 1, "inr": 1.53, "afp": 95.0})
```

This partial example demonstrates the call signature only. A real integration should collect and validate the complete clinical schema, preserve missing-value warnings and expose the new endpoint as a separate research task. Use the bundled full example for demonstrations.

In a presentation, say: “We built a separate clinical HCC prediction module using a documented public dataset.” Do not claim that the old 3D patient view now generates these clinical inputs or uses this model.
