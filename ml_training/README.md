# ArogyaAI ML Training

Trains the three on-device disease-detection models and the conjunctiva CV
model, then converts them to **int8-quantized TFLite** for offline inference on
low-end Android devices.

## Pipeline
```
src/preprocess.py      feature builders + (synthetic) dataset loaders
src/train.py           small NN training -> <disease>.keras + .features.json
src/convert_to_tflite.py  Keras -> quantized .tflite
notebooks/*.ipynb      step-by-step, mirrors the scripts above
models/                generated artefacts (git-ignored)
```

## Run
```bash
pip install -r requirements.txt
python src/train.py --disease tb --epochs 30 --out models
python src/train.py --disease diabetes --epochs 30 --out models
python src/train.py --disease anaemia --epochs 30 --out models
python src/convert_to_tflite.py --models models --out ../src/ml/models
```
Open `notebooks/01_train_tb_model.ipynb` (etc.) for the guided version.

## Datasets (brief)
| Disease | Source | Notes |
|---------|--------|-------|
| TB | Montgomery County & Shenzhen TB X-ray (NIH); ICMR India TB covariates | Symptom + epi features; image branch optional |
| Diabetes | Pima Indians Diabetes Database (UCI); Indian NSSO health survey | 8 clinical features + BMI |
| Anaemia | NHANES haemoglobin; NFHS/India anaemia survey | Symptom + diet + demographic |
| Conjunctiva CV | NIH conjunctival sets + Indian field photos | MobileNet regression → Hb g/dL |

When raw files are unavailable the loaders synthesise realistic labelled data
so the full train→convert pipeline always runs (accuracy target ≥ 85% on the
synthetic Indian-style split; validate on real data before release).

## Model → app contract
Feature order in `src/preprocess.py` **must** match `buildTensor()` in
`src/services/ml/index.js`. `convert_to_tflite.py` writes a
`<disease>.features.json` capturing this order. After conversion, point
`MODEL_FILES` in `src/services/ml/index.js` at the new `.tflite` files.
