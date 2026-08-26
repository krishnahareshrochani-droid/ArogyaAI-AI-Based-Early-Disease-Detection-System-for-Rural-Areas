"""One-off generator that emits the four training notebooks as valid .ipynb.

Run:  python _generate.py   (creates 01_*.ipynb ... 04_*.ipynb)
The notebooks themselves only contain runnable cells referencing ../src.
"""
import json
import os

NB_VERSION = 4


def nb(cells):
    return {
        "cells": cells,
        "metadata": {
            "kernelspec": {"display_name": "Python 3", "language": "python", "name": "python3"},
            "language_info": {"name": "python", "version": "3.10"},
        },
        "nbformat": NB_VERSION,
        "nbformat_minor": 5,
    }


def md(text):
    return {"cell_type": "markdown", "metadata": {}, "source": text.splitlines(keepends=True)}


def code(text):
    return {"cell_type": "code", "execution_count": None, "metadata": {}, "outputs": [], "source": text.splitlines(keepends=True)}


def save(name, cells):
    with open(name, "w") as f:
        json.dump(nb(cells), f, indent=1)
    print("wrote", name)


common_preamble = [
    md("# ArogyaAI — TB Detection Model\n"
       "Trains a small, quantisation-friendly neural network on TB symptom +\n"
       "epidemiological features and converts it to an int8-quantized TFLite model\n"
       "for on-device inference in the ArogyaAI app.\n\n"
       "**Data**: Montgomery County / Shenzhen TB X-ray metadata (NIH) + ICMR India\n"
       "TB prevalence covariates. Falls back to a realistic synthetic labelled set\n"
       "when raw files are absent, so the pipeline always runs end-to-end."),
    code(
        "import sys, os\n"
        "sys.path.append('../src')\n"
        "import numpy as np\n"
        "import pandas as pd\n"
        "import tensorflow as tf\n"
        "from preprocess import load_dataset, build_tabular, TB_FEATURES\n"
        "from train import make_model, train\n"
        "from convert_to_tflite import convert\n"
        "print('TF', tf.__version__)"
    ),
]

tb_cells = common_preamble + [
    md("## 1. Load & prepare data"),
    code(
        "df = load_dataset('tb', data_path=None)  # pass a CSV path to use real data\n"
        "X = build_tabular(df, TB_FEATURES)\n"
        "y = df['label'].to_numpy().astype(int)\n"
        "print('samples:', len(df), 'positives:', int(y.sum()))\n"
        "df.head()"
    ),
    md("## 2. Train (target >= 85% accuracy on validation)"),
    code(
        "acc = train('tb', epochs=30, out_dir='../models')\n"
        "assert acc >= 0.85, 'Accuracy below target 85%'"
    ),
    md("## 3. Convert to quantized TFLite"),
    code(
        "convert('../models/tb.keras', '../models/tb.features.json', '../../src/ml/models/tb.tflite')\n"
        "print('TB TFLite ready -> src/ml/models/tb.tflite')"
    ),
]

diabetes_cells = [
    md("# ArogyaAI — Diabetes Detection Model\n"
       "Symptom + BMI + family-history classifier. Uses the **Pima Indians Diabetes\n"
       "Database (UCI)** and Indian NSSO health-survey covariates. Synthetic fallback\n"
       "included for offline reproducibility."),
    code(
        "import sys, os\n"
        "sys.path.append('../src')\n"
        "import numpy as np, pandas as pd, tensorflow as tf\n"
        "from preprocess import load_dataset, build_tabular, DIABETES_FEATURES\n"
        "from train import train\n"
        "from convert_to_tflite import convert\n"
        "df = load_dataset('diabetes')\n"
        "X = build_tabular(df, DIABETES_FEATURES)\n"
        "y = df['label'].to_numpy().astype(int)\n"
        "print('samples:', len(df), 'positives:', int(y.sum()))"
    ),
    code(
        "acc = train('diabetes', epochs=30, out_dir='../models')\n"
        "assert acc >= 0.85"
    ),
    code(
        "convert('../models/diabetes.keras', '../models/diabetes.features.json',\n"
        "        '../../src/ml/models/diabetes.tflite')\n"
        "print('Diabetes TFLite ready')"
    ),
]

anaemia_cells = [
    md("# ArogyaAI — Anaemia Detection Model\n"
       "Screening classifier from symptom + dietary + demographic features\n"
       "(NHANES haemoglobin + Indian NFHS/anaemia survey covariates)."),
    code(
        "import sys\n"
        "sys.path.append('../src')\n"
        "import numpy as np, pandas as pd, tensorflow as tf\n"
        "from preprocess import load_dataset, build_tabular, ANAEMIA_FEATURES\n"
        "from train import train\n"
        "from convert_to_tflite import convert\n"
        "df = load_dataset('anaemia')\n"
        "X = build_tabular(df, ANAEMIA_FEATURES)\n"
        "y = df['label'].to_numpy().astype(int)\n"
        "print('samples:', len(df), 'positives:', int(y.sum()))"
    ),
    code(
        "acc = train('anaemia', epochs=30, out_dir='../models')\n"
        "assert acc >= 0.85"
    ),
    code(
        "convert('../models/anaemia.keras', '../models/anaemia.features.json',\n"
        "        '../../src/ml/models/anaemia.tflite')\n"
        "print('Anaemia TFLite ready')"
    ),
]

conj_cells = [
    md("# ArogyaAI — Conjunctiva / Nail-bed CV (non-invasive haemoglobin)\n"
       "Innovative camera-based anaemia screen. A MobileNet feature extractor is\n"
       "trained on conjunctival / nail-bed images to regress haemoglobin (g/dL).\n"
       "Output is quantized to TFLite and runs entirely on-device.\n\n"
       "**Data**: NIH conjunctival image sets + Indian field photos. This notebook\n"
       "shows the training/export scaffolding; pair it with the on-device redness\n"
       "extractor in `src/services/ml/conjunctiva.js`."),
    code(
        "import tensorflow as tf\n"
        "from tensorflow.keras.applications import MobileNetV2\n"
        "from tensorflow.keras import layers, models\n"
        "print('TF', tf.__version__)\n"
        "\n"
        "def build_cv_model(input_shape=(96, 96, 3)):\n"
        "    base = MobileNetV2(input_shape=input_shape, include_top=False, weights='imagenet')\n"
        "    base.trainable = False\n"
        "    x = layers.GlobalAveragePooling2D()(base.output)\n"
        "    x = layers.Dense(32, activation='relu')(x)\n"
        "    out = layers.Dense(1, name='hb')(x)  # regression: haemoglobin g/dL\n"
        "    m = models.Model(base.input, out)\n"
        "    m.compile(optimizer='adam', loss='mse', metrics=['mae'])\n"
        "    return m\n"
        "\n"
        "model = build_cv_model()\n"
        "model.summary()"
    ),
    md("## Train on conjunctival image dataset (regression target = Hb g/dL)\n"
       "Replace the generator below with your image pipeline (tf.data loading of\n"
       "ROI-cropped conjunctiva / nail-bed photos + Hb labels)."),
    code(
        "import numpy as np\n"
        "# Placeholder training loop — swap in real image DataLoader.\n"
        "X = np.random.rand(64, 96, 96, 3).astype('float32')\n"
        "y = np.random.uniform(5, 15, size=(64,)).astype('float32')\n"
        "model.fit(X, y, epochs=1, batch_size=16, verbose=1)\n"
        "model.save('../models/conjunctiva_cv.keras')\n"
        "print('CV model saved (replace with real training)')"
    ),
    md("## Export to TFLite (quantized) for on-device use"),
    code(
        "converter = tf.lite.TFLiteConverter.from_keras_model(model)\n"
        "converter.optimizations = [tf.lite.Optimize.DEFAULT]\n"
        "tflite = converter.convert()\n"
        "with open('../../src/ml/models/conjunctiva_cv.tflite', 'wb') as f:\n"
        "    f.write(tflite)\n"
        "print('Conjunctiva CV TFLite exported')"
    ),
]

if __name__ == "__main__":
    save("01_train_tb_model.ipynb", tb_cells)
    save("02_train_diabetes_model.ipynb", diabetes_cells)
    save("03_train_anaemia_model.ipynb", anaemia_cells)
    save("04_train_conjunctiva_cv_model.ipynb", conj_cells)
