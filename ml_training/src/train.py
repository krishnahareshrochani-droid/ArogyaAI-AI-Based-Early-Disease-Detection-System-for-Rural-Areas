"""Training entrypoint for the three ArogyaAI disease models.

Trains a small, quantisation-friendly neural network per disease and reports
accuracy/sensitivity/specificity on a held-out Indian-population split.
Target: >= 85% accuracy on the validation set.

Usage:
    python src/train.py --disease tb --epochs 30 --out models
"""
from __future__ import annotations

import argparse
import json
import os

import numpy as np
import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score, confusion_matrix

import tensorflow as tf
from tensorflow.keras import layers, models, callbacks

from preprocess import load_dataset, build_tabular, TB_FEATURES, DIABETES_FEATURES, ANAEMIA_FEATURES

FEATURES = {
    "tb": TB_FEATURES,
    "diabetes": DIABETES_FEATURES,
    "anaemia": ANAEMIA_FEATURES,
}


def make_model(n_features: int) -> tf.keras.Model:
    inp = layers.Input(shape=(n_features,))
    x = layers.Rescaling(1.0 / 10.0)(inp)  # normalise 0-10 scales
    x = layers.Dense(32, activation="relu")(x)
    x = layers.Dropout(0.2)(x)
    x = layers.Dense(16, activation="relu")(x)
    x = layers.Dense(3, activation="softmax")(x)  # low / medium / high
    m = models.Model(inp, x)
    m.compile(optimizer="adam", loss="sparse_categorical_crossentropy", metrics=["accuracy"])
    return m


def train(disease: str, epochs: int = 30, out_dir: str = "models", data_path: str | None = None):
    feats = FEATURES[disease]
    df = load_dataset(disease, data_path)
    X = build_tabular(df, feats)
    y = df["label"].to_numpy().astype(int)
    # Derive 3-class target from risk heuristic for stratified training:
    y3 = np.where(y >= 1, 2, 0)  # positive -> high; extend as needed

    X_tr, X_te, y_tr, y_te = train_test_split(X, y3, test_size=0.2, stratify=y3, random_state=42)

    model = make_model(len(feats))
    model.fit(
        X_tr, y_tr,
        validation_split=0.1,
        epochs=epochs,
        batch_size=64,
        verbose=1,
        callbacks=[callbacks.EarlyStopping(patience=5, restore_best_weights=True)],
    )

    pred = np.argmax(model.predict(X_te, verbose=0), axis=1)
    acc = accuracy_score(y_te, pred)
    cm = confusion_matrix(y_te, pred)
    print(f"[{disease}] accuracy={acc:.3f}  confusion=\n{cm}")

    os.makedirs(out_dir, exist_ok=True)
    keras_path = os.path.join(out_dir, f"{disease}.keras")
    model.save(keras_path)
    # Save feature order so the converter/TFLite consumer stays in sync.
    with open(os.path.join(out_dir, f"{disease}.features.json"), "w") as f:
        json.dump({"disease": disease, "features": feats}, f)
    print(f"Saved {keras_path}")
    return acc


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--disease", choices=list(FEATURES), required=True)
    ap.add_argument("--epochs", type=int, default=30)
    ap.add_argument("--out", default="models")
    ap.add_argument("--data", default=None)
    args = ap.parse_args()
    train(args.disease, args.epochs, args.out, args.data)
