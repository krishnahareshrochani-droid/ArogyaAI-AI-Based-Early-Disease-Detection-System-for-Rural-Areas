"""Data preprocessing utilities for ArogyaAI disease models.

Provides feature builders that map raw screening rows to the SAME feature
order the on-device `buildTensor()` expects (see src/services/ml/index.js),
so a model trained here runs identically in the app.

Datasets referenced in the project brief:
  - TB            : Montgomery County / Shenzhen TB X-ray (NIH) + ICMR India
                   TB prevalence covariates; symptom tabular features.
  - Diabetes      : Pima Indians Diabetes Database (UCI) + Indian NSSO health
                   survey covariates.
  - Anaemia       : NHANES haemoglobin + Indian NFHS/anaemia survey covariates.

For reproducibility without external downloads, each loader can synthesise a
realistic labelled dataset when the source file is absent.
"""
from __future__ import annotations

import numpy as np
import pandas as pd

RANDOM_STATE = 42

# Feature order MUST match buildTensor() in the mobile app.
TB_FEATURES = ["coughDuration", "coughBlood", "nightSweats", "weightLoss",
               "feverDuration", "chestPain", "fatigue", "appetiteLoss",
               "age", "tbContact", "smoking"]
DIABETES_FEATURES = ["age", "bmi", "familyHistory", "urinationFreq", "thirst",
                     "weightLoss", "fatigue", "blurredVision", "slowHealing",
                     "activityLevel"]
ANAEMIA_FEATURES = ["fatigue", "skinPaleness", "shortnessBreath", "dizziness",
                    "coldExtremities", "headache", "palpitations", "age",
                    "genderF", "dietVeg", "menstrualLoss"]


def _to_bool(v):
    return 1.0 if v in (True, 1, "yes", "Yes", "Y", "1") else 0.0


def build_tabular(df: pd.DataFrame, features: list[str]) -> np.ndarray:
    return df[features].astype(float).to_numpy()


def synthesise(disease: str, n: int = 4000) -> pd.DataFrame:
    """Produce a realistic labelled dataset for offline training/repro."""
    rng = np.random.default_rng(RANDOM_STATE)
    if disease == "tb":
        cough = rng.integers(0, 60, n)
        blood = rng.binomial(1, 0.18, n)
        night = rng.binomial(1, 0.4, n)
        wl = rng.binomial(1, 0.35, n)
        fever = rng.integers(0, 30, n)
        chest = rng.integers(0, 11, n)
        fat = rng.integers(0, 11, n)
        app = rng.binomial(1, 0.3, n)
        age = rng.integers(5, 85, n)
        contact = rng.binomial(1, 0.2, n)
        smoking = rng.binomial(1, 0.3, n)
        score = (cough >= 14) * 28 + blood * 22 + night * 10 + wl * 12 + (fever >= 7) * 10 + (chest / 10) * 6 + (fat / 10) * 6 + app * 6 + contact * 8 + smoking * 4
        y = (score >= 50).astype(int)
        return pd.DataFrame({**{k: v for k, v in zip(TB_FEATURES, [cough, blood, night, wl, fever, chest, fat, app, age, contact, smoking])}, "label": y})
    if disease == "diabetes":
        age = rng.integers(18, 90, n)
        bmi = rng.normal(27, 5, n).clip(12, 50)
        fam = rng.binomial(1, 0.35, n)
        uri = rng.binomial(1, 0.4, n)
        thirst = rng.integers(0, 11, n)
        wl = rng.binomial(1, 0.25, n)
        fat = rng.integers(0, 11, n)
        blur = rng.binomial(1, 0.3, n)
        slow = rng.binomial(1, 0.3, n)
        act = rng.integers(0, 11, n)
        score = (age >= 45) * 1 + (bmi >= 30) * 16 + (bmi >= 25) * 9 + fam * 15 + uri * 12 + (thirst / 10) * 10 + wl * 10 + (fat / 10) * 6 + blur * 8 + slow * 9
        y = (score >= 45).astype(int)
        return pd.DataFrame({**{k: v for k, v in zip(DIABETES_FEATURES, [age, bmi, fam, uri, thirst, wl, fat, blur, slow, act])}, "label": y})
    # anaemia
    fat = rng.integers(0, 11, n)
    pale = rng.integers(0, 11, n)
    sob = rng.binomial(1, 0.35, n)
    diz = rng.integers(0, 11, n)
    cold = rng.binomial(1, 0.3, n)
    head = rng.integers(0, 11, n)
    pal = rng.binomial(1, 0.3, n)
    age = rng.integers(5, 80, n)
    genderF = rng.binomial(1, 0.5, n)
    dietVeg = rng.binomial(1, 0.4, n)
    men = rng.integers(0, 11, n)
    score = (fat / 10) * 18 + (pale / 10) * 20 + sob * 12 + (diz / 10) * 10 + cold * 6 + (head / 10) * 6 + pal * 10 + dietVeg * 8 + genderF * 4 + (men >= 5) * 12
    y = (score >= 45).astype(int)
    return pd.DataFrame({**{k: v for k, v in zip(ANAEMIA_FEATURES, [fat, pale, sob, diz, cold, head, pal, age, genderF, dietVeg, men])}, "label": y})


def load_dataset(disease: str, path: str | None = None) -> pd.DataFrame:
    if path and __import__("os").path.exists(path):
        df = pd.read_csv(path)
        # Map to expected features + label column 'label' (1 = positive).
        return df
    return synthesise(disease)
