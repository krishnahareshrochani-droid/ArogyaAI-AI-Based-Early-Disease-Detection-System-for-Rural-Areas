# On-device TFLite models

Drop the trained, **int8-quantized** `.tflite` model files here:

- `tb.tflite`
- `diabetes.tflite`
- `anaemia.tflite`
- `conjunctiva_cv.tflite`  (camera-based anaemia CV)

These are produced by the training pipeline in `/ml_training`
(`python src/convert_to_tflite.py --out src/ml/models`).

Until these files exist, the app automatically falls back to the transparent,
offline clinical heuristic in `src/services/ml/riskUtils.js`, so the app is
fully functional with **zero model files** (and stays under the 50 MB budget).

To enable a real model, also set its path in `MODEL_FILES` inside
`src/services/ml/index.js`.
