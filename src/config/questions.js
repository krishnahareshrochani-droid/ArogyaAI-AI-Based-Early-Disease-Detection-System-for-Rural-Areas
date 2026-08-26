/**
 * Symptom questionnaire definitions for each disease module.
 * Each question maps to a UI control (boolean | scale | number) and a key that
 * matches the ML input tensor order (see services/ml/riskUtils.js & index.js).
 * All labels are translation keys resolved at render time.
 */
import { t } from '../i18n';

export const TB_QUESTIONS = [
  { key: 'coughDuration', type: 'number', step: 1, unit: 'days', emoji: '😷', labelKey: 'questions.tb.coughDuration' },
  { key: 'coughBlood', type: 'boolean', emoji: '🩸', labelKey: 'questions.tb.coughBlood' },
  { key: 'nightSweats', type: 'boolean', emoji: '🌙', labelKey: 'questions.tb.nightSweats' },
  { key: 'weightLoss', type: 'boolean', emoji: '⚖️', labelKey: 'questions.tb.weightLoss' },
  { key: 'feverDuration', type: 'number', step: 1, unit: 'days', emoji: '🌡️', labelKey: 'questions.tb.feverDuration' },
  { key: 'chestPain', type: 'scale', emoji: '💔', labelKey: 'questions.tb.chestPain' },
  { key: 'fatigue', type: 'scale', emoji: '😴', labelKey: 'questions.tb.fatigue' },
  { key: 'appetiteLoss', type: 'boolean', emoji: '🍽️', labelKey: 'questions.tb.appetiteLoss' },
  { key: 'age', type: 'number', step: 1, unit: 'yrs', emoji: '🎂', labelKey: 'questions.tb.age' },
  { key: 'tbContact', type: 'boolean', emoji: '🤝', labelKey: 'questions.tb.tbContact' },
  { key: 'smoking', type: 'boolean', emoji: '🚬', labelKey: 'questions.tb.smoking' },
];

export const DIABETES_QUESTIONS = [
  { key: 'age', type: 'number', step: 1, unit: 'yrs', emoji: '🎂', labelKey: 'questions.diabetes.age' },
  { key: 'bmi', type: 'number', step: 1, unit: 'BMI', emoji: '⚖️', labelKey: 'questions.diabetes.bmi' },
  { key: 'familyHistory', type: 'boolean', emoji: '👪', labelKey: 'questions.diabetes.familyHistory' },
  { key: 'urinationFreq', type: 'boolean', emoji: '🚻', labelKey: 'questions.diabetes.urinationFreq' },
  { key: 'thirst', type: 'scale', emoji: '💧', labelKey: 'questions.diabetes.thirst' },
  { key: 'weightLoss', type: 'boolean', emoji: '📉', labelKey: 'questions.diabetes.weightLoss' },
  { key: 'fatigue', type: 'scale', emoji: '😴', labelKey: 'questions.diabetes.fatigue' },
  { key: 'blurredVision', type: 'boolean', emoji: '👁️', labelKey: 'questions.diabetes.blurredVision' },
  { key: 'slowHealing', type: 'boolean', emoji: '🩹', labelKey: 'questions.diabetes.slowHealing' },
  { key: 'activityLevel', type: 'scale', emoji: '🏃', labelKey: 'questions.diabetes.activityLevel' },
];

export const ANAEMIA_QUESTIONS = [
  { key: 'fatigue', type: 'scale', emoji: '😴', labelKey: 'questions.anaemia.fatigue' },
  { key: 'skinPaleness', type: 'scale', emoji: '🫥', labelKey: 'questions.anaemia.skinPaleness' },
  { key: 'shortnessBreath', type: 'boolean', emoji: '😮‍💨', labelKey: 'questions.anaemia.shortnessBreath' },
  { key: 'dizziness', type: 'scale', emoji: '💫', labelKey: 'questions.anaemia.dizziness' },
  { key: 'coldExtremities', type: 'boolean', emoji: '🥶', labelKey: 'questions.anaemia.coldExtremities' },
  { key: 'headache', type: 'scale', emoji: '🤕', labelKey: 'questions.anaemia.headache' },
  { key: 'palpitations', type: 'boolean', emoji: '💓', labelKey: 'questions.anaemia.palpitations' },
  { key: 'age', type: 'number', step: 1, unit: 'yrs', emoji: '🎂', labelKey: 'questions.anaemia.age' },
  { key: 'gender', type: 'boolean', emoji: '🚻', labelKey: 'questions.anaemia.gender' },
  { key: 'diet', type: 'boolean', emoji: '🥗', labelKey: 'questions.anaemia.diet' },
  { key: 'menstrualLoss', type: 'scale', emoji: '🩸', labelKey: 'questions.anaemia.menstrualLoss' },
];

export const QUESTION_MAP = {
  tb: TB_QUESTIONS,
  diabetes: DIABETES_QUESTIONS,
  anaemia: ANAEMIA_QUESTIONS,
};
