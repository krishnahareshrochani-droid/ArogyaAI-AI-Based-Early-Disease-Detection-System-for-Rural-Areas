/**
 * On-device ML inference orchestrator.
 *
 * Strategy (offline-first, <2s on low-end devices):
 *   1. If a trained, quantized `.tflite` model is configured for the disease,
 *      load it once (warm-up) and run inference on-device.
 *   2. Otherwise fall back to the transparent clinical heuristic in
 *      `riskUtils.js` so the app is fully functional with zero model files.
 *
 * To plug in a real model: drop `tb.tflite` / `diabetes.tflite` /
 * `anaemia.tflite` into `src/ml/models/` (see /ml_training to produce them),
 * install `react-native-fast-tflite`, and set the path in MODEL_FILES below.
 * The wrapper auto-detects them at warm-up time.
 */

import { SCORERS } from './riskUtils';

// react-native-fast-tflite is the recommended on-device runtime.
// Imported lazily so the app still builds/runs without it installed.
let TfLite = null;
let sessions = {};

async function ensureTfLite() {
  if (TfLite) return TfLite;
  try {
    TfLite = require('react-native-fast-tflite').default;
  } catch (e) {
    TfLite = null;
  }
  return TfLite;
}

// Model file *availability* is determined at build/runtime. We default to
// `null` (use the transparent heuristic) and let the warmUp() routine detect a
// genuinely bundled `.tflite` via the fast-tflite loader. To enable a real
// model, drop the file into src/ml/models and reference it here.
const MODEL_FILES = {
  tb: null,
  diabetes: null,
  anaemia: null,
};

async function warmUp(disease) {
  if (sessions[disease]) return sessions[disease];
  const file = MODEL_FILES[disease];
  const Tf = await ensureTfLite();
  if (!Tf || !file) return null;
  try {
    // fast-tflite expects the model asset source.
    const session = await Tf.loadModel({ model: file, labels: [] });
    sessions[disease] = session;
    return session;
  } catch (e) {
    return null;
  }
}

/**
 * Run inference for a disease given normalised inputs.
 * Returns the standard shape from riskUtils plus `modelSource`.
 */
export async function runInference(disease, inputs, opts = {}) {
  const scorer = SCORERS[disease];
  if (!scorer) throw new Error(`Unknown disease: ${disease}`);

  const started = Date.now();
  const timeoutMs = opts.timeoutMs || 2000;

  const session = await Promise.race([
    warmUp(disease),
    new Promise((res) => setTimeout(() => res(null), timeoutMs)),
  ]);

  if (session) {
    try {
      const tensor = buildTensor(disease, inputs);
      const out = await session.run(tensor);
      // out: [risk_low, risk_medium, risk_high] probabilities
      const [low, medium, high] = out;
      const riskPercent = Math.round((medium * 0.5 + high * 1.0) * 100);
      const heuristic = scorer(inputs);
      return {
        ...heuristic,
        riskPercent: Math.max(riskPercent, heuristic.riskPercent),
        modelSource: 'tflite',
        inferenceMs: Date.now() - started,
      };
    } catch (e) {
      // fall through to heuristic
    }
  }

  const heuristic = scorer(inputs);
  return {
    ...heuristic,
    modelSource: 'heuristic',
    inferenceMs: Date.now() - started,
  };
}

/**
 * Map raw screening inputs to a flat numeric tensor in model feature order.
 * Kept in sync with the training pipeline in /ml_training (see feature spec).
 */
export function buildTensor(disease, inputs) {
  const num = (v) => (v ? 1 : 0);
  if (disease === 'tb') {
    return [
      Number(inputs.coughDuration) || 0,
      num(inputs.coughBlood),
      num(inputs.nightSweats),
      num(inputs.weightLoss),
      Number(inputs.feverDuration) || 0,
      Number(inputs.chestPain) || 0,
      Number(inputs.fatigue) || 0,
      num(inputs.appetiteLoss),
      Number(inputs.age) || 0,
      num(inputs.tbContact),
      num(inputs.smoking),
    ];
  }
  if (disease === 'diabetes') {
    return [
      Number(inputs.age) || 0,
      Number(inputs.bmi) || 0,
      num(inputs.familyHistory),
      num(inputs.urinationFreq),
      Number(inputs.thirst) || 0,
      num(inputs.weightLoss),
      Number(inputs.fatigue) || 0,
      num(inputs.blurredVision),
      num(inputs.slowHealing),
      Number(inputs.activityLevel) || 0,
    ];
  }
  // anaemia
  return [
    Number(inputs.fatigue) || 0,
    Number(inputs.skinPaleness) || 0,
    num(inputs.shortnessBreath),
    Number(inputs.dizziness) || 0,
    num(inputs.coldExtremities),
    Number(inputs.headache) || 0,
    num(inputs.palpitations),
    Number(inputs.age) || 0,
    inputs.gender === 'female' ? 1 : 0,
    inputs.diet === 'veg' ? 1 : 0,
    Number(inputs.menstrualLoss) || 0,
  ];
}

export * from './riskUtils';
