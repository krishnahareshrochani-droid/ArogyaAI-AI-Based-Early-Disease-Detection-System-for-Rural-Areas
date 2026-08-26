"""Convert trained Keras models to quantized TFLite for on-device inference.

Produces an int8-quantized .tflite (small size, fast on low-end Android) and
reports the final model size. Drop the output into the app at
`src/ml/models/<disease>.tflite` and set MODEL_FILES in
`src/services/ml/index.js`.

Usage:
    python src/convert_to_tflite.py --models models --out src/ml/models
"""
from __future__ import annotations

import os
import json
import argparse
import numpy as np

import tensorflow as tf


def representative_dataset_gen(features_len: int, n: int = 100):
    rng = np.random.default_rng(0)
    for _ in range(n):
        yield [rng.integers(0, 11, size=(1, features_len)).astype(np.float32)]


def convert(keras_path: str, features_path: str, out_path: str):
    with open(features_path) as f:
        meta = json.load(f)
    flen = len(meta["features"])

    model = tf.keras.models.load_model(keras_path)
    converter = tf.lite.TFLiteConverter.from_keras_model(model)
    converter.optimizations = [tf.lite.Optimize.DEFAULT]
    converter.representative_dataset = lambda: representative_dataset_gen(flen)
    converter.target_spec.supported_ops = [tf.lite.OpsSet.TFLITE_BUILTINS_INT8]
    converter.inference_input_type = tf.int8
    converter.inference_output_type = tf.int8
    tflite_model = converter.convert()

    with open(out_path, "wb") as f:
        f.write(tflite_model)
    size_kb = os.path.getsize(out_path) / 1024
    print(f"Wrote {out_path} ({size_kb:.1f} KB)")


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--models", default="models")
    ap.add_argument("--out", default="../../src/ml/models")
    args = ap.parse_args()
    for disease in ("tb", "diabetes", "anaemia"):
        kp = os.path.join(args.models, f"{disease}.keras")
        fp = os.path.join(args.models, f"{disease}.features.json")
        op = os.path.join(args.out, f"{disease}.tflite")
        if os.path.exists(kp) and os.path.exists(fp):
            os.makedirs(args.out, exist_ok=True)
            convert(kp, fp, op)
        else:
            print(f"[{disease}] skip: missing {kp} or {fp}")
