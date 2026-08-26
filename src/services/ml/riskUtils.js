/**
 * ArogyaAI – On-device risk modelling & explainable-AI utilities.
 * ---------------------------------------------------------------------------
 * Each disease module produces:
 *   - riskPercent   : 0–100 screening risk
 *   - riskLevel     : 'low' | 'medium' | 'high'
 *   - confidence    : 0–1 model confidence
 *   - contributingFactors : top symptoms that pushed the score up (XAI output)
 *
 * IMPLEMENTATION NOTE
 * -------------------
 * The app ships with a transparent, clinically-informed weighted scoring
 * function (derived from WHO / ICMR / MoHFW screening guidelines) that works
 * 100% offline with NO model file required. When a trained, quantized
 * `.tflite` model is present (produced by scripts in /ml_training), the
 * inference wrapper in `ml/index.js` prefers it and falls back to this
 * function otherwise. Both paths return the SAME shape so the UI is identical.
 */

import { RISK_LEVELS, RISK_THRESHOLDS } from '../../config/constants';

const clamp = (v, lo = 0, hi = 100) => Math.max(lo, Math.min(hi, v));

export function classifyRisk(riskPercent) {
  if (riskPercent <= RISK_THRESHOLDS.lowMax) return RISK_LEVELS.LOW;
  if (riskPercent <= RISK_THRESHOLDS.mediumMax) return RISK_LEVELS.MEDIUM;
  return RISK_LEVELS.HIGH;
}

function pickFactors(pairs, limit = 4) {
  // pairs: [{ key, label, weight }] where weight = positive contribution
  return pairs
    .filter((p) => p.weight > 0)
    .sort((a, b) => b.weight - a.weight)
    .slice(0, limit)
    .map((p) => p.label);
}

/* ------------------------------------------------------------------ TB -- */

export function scoreTB(inputs) {
  const i = {
    coughDuration: Number(inputs.coughDuration) || 0, // days
    coughBlood: inputs.coughBlood ? 1 : 0, // bool
    nightSweats: inputs.nightSweats ? 1 : 0,
    weightLoss: inputs.weightLoss ? 1 : 0,
    feverDuration: Number(inputs.feverDuration) || 0,
    chestPain: Number(inputs.chestPain) || 0, // 0-10
    fatigue: Number(inputs.fatigue) || 0, // 0-10
    appetiteLoss: inputs.appetiteLoss ? 1 : 0,
    age: Number(inputs.age) || 0,
    tbContact: inputs.tbContact ? 1 : 0,
    smoking: inputs.smoking ? 1 : 0,
  };

  // Weighting (domain knowledge: prolonged cough + constitutional symptoms =
  // classic TB screen; haemoptysis is a red-flag).
  let score = 0;
  const factors = [];

  if (i.coughDuration >= 14) {
    score += 28;
    factors.push({ key: 'coughDuration', label: 'Cough lasting 2+ weeks', weight: 28 });
  } else if (i.coughDuration >= 7) {
    score += 14;
    factors.push({ key: 'coughDuration', label: 'Cough lasting 1+ week', weight: 14 });
  }
  if (i.coughBlood) {
    score += 22;
    factors.push({ key: 'coughBlood', label: 'Blood in cough', weight: 22 });
  }
  if (i.nightSweats) {
    score += 10;
    factors.push({ key: 'nightSweats', label: 'Night sweats', weight: 10 });
  }
  if (i.weightLoss) {
    score += 12;
    factors.push({ key: 'weightLoss', label: 'Unexplained weight loss', weight: 12 });
  }
  if (i.feverDuration >= 7) {
    score += 10;
    factors.push({ key: 'feverDuration', label: 'Fever lasting 1+ week', weight: 10 });
  }
  score += (i.chestPain / 10) * 6;
  if (i.chestPain >= 5) factors.push({ key: 'chestPain', label: 'Significant chest pain', weight: (i.chestPain / 10) * 6 });
  score += (i.fatigue / 10) * 6;
  if (i.fatigue >= 5) factors.push({ key: 'fatigue', label: 'Marked fatigue', weight: (i.fatigue / 10) * 6 });
  if (i.appetiteLoss) {
    score += 6;
    factors.push({ key: 'appetiteLoss', label: 'Loss of appetite', weight: 6 });
  }
  if (i.tbContact) {
    score += 8;
    factors.push({ key: 'tbContact', label: 'Known TB contact', weight: 8 });
  }
  if (i.smoking) {
    score += 4;
    factors.push({ key: 'smoking', label: 'Smoking / tobacco use', weight: 4 });
  }
  if (i.age >= 60) score += 2;

  const riskPercent = Math.round(clamp(score));

  // Confidence grows with the number of strong, specific signals.
  const strongSignals = [i.coughBlood, i.coughDuration >= 14, i.nightSweats, i.weightLoss, i.tbContact];
  const confidence = clamp(0.55 + 0.09 * strongSignals.filter(Boolean).length, 0, 1);

  return {
    disease: 'tb',
    riskPercent,
    riskLevel: classifyRisk(riskPercent),
    confidence: Number(confidence.toFixed(2)),
    contributingFactors: pickFactors(factors),
  };
}

/* ------------------------------------------------------------ Diabetes -- */

export function scoreDiabetes(inputs) {
  const i = {
    age: Number(inputs.age) || 0,
    bmi: Number(inputs.bmi) || 0,
    familyHistory: inputs.familyHistory ? 1 : 0,
    urinationFreq: inputs.urinationFreq ? 1 : 0,
    thirst: Number(inputs.thirst) || 0, // 0-10
    weightLoss: inputs.weightLoss ? 1 : 0,
    fatigue: Number(inputs.fatigue) || 0, // 0-10
    blurredVision: inputs.blurredVision ? 1 : 0,
    slowHealing: inputs.slowHealing ? 1 : 0,
    activityLevel: Number(inputs.activityLevel) || 0, // 0-10
  };

  let score = 0;
  const factors = [];

  if (i.age >= 45) {
    score += 12;
    factors.push({ key: 'age', label: 'Age 45 or above', weight: 12 });
  } else if (i.age >= 35) {
    score += 6;
  }
  if (i.bmi >= 30) {
    score += 16;
    factors.push({ key: 'bmi', label: 'Obese (BMI ≥ 30)', weight: 16 });
  } else if (i.bmi >= 25) {
    score += 9;
    factors.push({ key: 'bmi', label: 'Overweight (BMI ≥ 25)', weight: 9 });
  }
  if (i.familyHistory) {
    score += 15;
    factors.push({ key: 'familyHistory', label: 'Family history of diabetes', weight: 15 });
  }
  if (i.urinationFreq) {
    score += 12;
    factors.push({ key: 'urinationFreq', label: 'Frequent urination', weight: 12 });
  }
  score += (i.thirst / 10) * 10;
  if (i.thirst >= 5) factors.push({ key: 'thirst', label: 'Excessive thirst', weight: (i.thirst / 10) * 10 });
  if (i.weightLoss) {
    score += 10;
    factors.push({ key: 'weightLoss', label: 'Unexplained weight loss', weight: 10 });
  }
  score += (i.fatigue / 10) * 6;
  if (i.fatigue >= 5) factors.push({ key: 'fatigue', label: 'Persistent fatigue', weight: (i.fatigue / 10) * 6 });
  if (i.blurredVision) {
    score += 8;
    factors.push({ key: 'blurredVision', label: 'Blurred vision', weight: 8 });
  }
  if (i.slowHealing) {
    score += 9;
    factors.push({ key: 'slowHealing', label: 'Slow-healing wounds', weight: 9 });
  }
  // Lower activity slightly increases risk.
  score += ((10 - i.activityLevel) / 10) * 2;

  const riskPercent = Math.round(clamp(score));
  const strongSignals = [i.familyHistory, i.bmi >= 30, i.urinationFreq && i.thirst >= 5, i.slowHealing, i.age >= 45];
  const confidence = clamp(0.6 + 0.08 * strongSignals.filter(Boolean).length, 0, 1);

  return {
    disease: 'diabetes',
    riskPercent,
    riskLevel: classifyRisk(riskPercent),
    confidence: Number(confidence.toFixed(2)),
    contributingFactors: pickFactors(factors),
  };
}

/* ------------------------------------------------------------- Anaemia -- */

export function scoreAnaemia(inputs) {
  const i = {
    fatigue: Number(inputs.fatigue) || 0, // 0-10
    skinPaleness: Number(inputs.skinPaleness) || 0, // 0-10
    shortnessBreath: inputs.shortnessBreath ? 1 : 0,
    dizziness: Number(inputs.dizziness) || 0, // frequency 0-10
    coldExtremities: inputs.coldExtremities ? 1 : 0,
    headache: Number(inputs.headache) || 0, // 0-10
    palpitations: inputs.palpitations ? 1 : 0,
    age: Number(inputs.age) || 0,
    gender: inputs.gender || 'female',
    diet: inputs.diet || 'nonveg', // 'veg' | 'nonveg'
    menstrualLoss: Number(inputs.menstrualLoss) || 0, // 0-10 (females)
  };

  let score = 0;
  const factors = [];

  score += (i.fatigue / 10) * 18;
  if (i.fatigue >= 5) factors.push({ key: 'fatigue', label: 'Marked fatigue', weight: (i.fatigue / 10) * 18 });
  score += (i.skinPaleness / 10) * 20;
  if (i.skinPaleness >= 4) factors.push({ key: 'skinPaleness', label: 'Pale skin / conjunctiva', weight: (i.skinPaleness / 10) * 20 });
  if (i.shortnessBreath) {
    score += 12;
    factors.push({ key: 'shortnessBreath', label: 'Shortness of breath', weight: 12 });
  }
  score += (i.dizziness / 10) * 10;
  if (i.dizziness >= 4) factors.push({ key: 'dizziness', label: 'Frequent dizziness', weight: (i.dizziness / 10) * 10 });
  if (i.coldExtremities) {
    score += 6;
    factors.push({ key: 'coldExtremities', label: 'Cold hands & feet', weight: 6 });
  }
  score += (i.headache / 10) * 6;
  if (i.headache >= 4) factors.push({ key: 'headache', label: 'Frequent headaches', weight: (i.headache / 10) * 6 });
  if (i.palpitations) {
    score += 10;
    factors.push({ key: 'palpitations', label: 'Heart palpitations', weight: 10 });
  }

  // Dietary & demographic modifiers. (gender collected as a male/female
  // boolean toggle in the questionnaire: false => female.)
  const isFemale = i.gender === 'female' || i.gender === false;
  if (i.diet === 'veg') {
    score += 8;
    factors.push({ key: 'diet', label: 'Vegetarian diet (lower haem iron)', weight: 8 });
  }
  if (isFemale) {
    score += 4;
    if (i.menstrualLoss >= 5) {
      score += 12;
      factors.push({ key: 'menstrualLoss', label: 'Heavy menstrual blood loss', weight: 12 });
    }
  }
  if (i.age >= 60) score += 3;
  if (i.age <= 5) score += 3; // young children are higher risk

  const riskPercent = Math.round(clamp(score));
  const strongSignals = [i.skinPaleness >= 4, i.palpitations, i.shortnessBreath, i.menstrualLoss >= 5, i.fatigue >= 5];
  const confidence = clamp(0.55 + 0.09 * strongSignals.filter(Boolean).length, 0, 1);

  return {
    disease: 'anaemia',
    riskPercent,
    riskLevel: classifyRisk(riskPercent),
    confidence: Number(confidence.toFixed(2)),
    contributingFactors: pickFactors(factors),
  };
}

export const SCORERS = {
  tb: scoreTB,
  diabetes: scoreDiabetes,
  anaemia: scoreAnaemia,
};
