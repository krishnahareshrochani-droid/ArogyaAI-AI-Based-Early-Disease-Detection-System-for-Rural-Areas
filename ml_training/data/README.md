# Datasets (place raw files here)

Drop real datasets in this folder. Each `preprocess.load_dataset(disease, path)`
will load a CSV placed here and map it to the expected feature columns; if the
file is absent, a realistic labelled synthetic dataset is generated instead.

Suggested files:
- `tb.csv`        — Montgomery/Shenzhen + ICMR TB symptom covariates
- `diabetes.csv`  — Pima Indians Diabetes (UCI) + NSSO survey covariates
- `anaemia.csv`   — NHANES / NFHS anaemia survey covariates
- `conjunctiva/` — conjunctival & nail-bed images + Hb labels (for CV model)

Column contract (per disease) is defined in `../src/preprocess.py`
(`TB_FEATURES`, `DIABETES_FEATURES`, `ANAEMIA_FEATURES`) and MUST match
`buildTensor()` in `src/services/ml/index.js`.
