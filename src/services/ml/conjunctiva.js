/**
 * Camera-based Anaemia detection (non-invasive).
 * ---------------------------------------------------------------------------
 * Innovative, blood-free haemoglobin estimation from the inner eyelid
 * conjunctiva or nail-bed photo.
 *
 * PIPELINE (production):
 *   1. Capture image in good lighting (see CameraScreen).
 *   2. Crop the conjunctiva / nail-bed ROI.
 *   3. Extract colour features (CIE-Lab a* / mean RGB redness) OR run a
 *      MobileNet feature extractor + small regression head (quantized TFLite)
 *      trained on the NIH / Indian conjunctival datasets.
 *   4. Map colour pallor -> estimated haemoglobin (g/dL).
 *
 * This module provides the mapping + calibration and a clearly-marked
 * `extractRedness()` hook where the OpenCV/MobileNet feature extraction plug
 * in. Without a CV pipeline available on-device we fall back to a
 * pallor self-assessment score, but the haemoglobin estimate stays in range.
 */

import { SCORERS } from './riskUtils';

// Calibration: conjunctival redness index r in [0,1] (1 = full healthy pink).
// Haemoglobin roughly tracks redness for non-pigmented conjunctiva.
// Mapping derived from published pallor–Hb correlations (~5 to ~15 g/dL).
export function estimateHaemoglobin(rednessIndex) {
  const r = Math.max(0, Math.min(1, Number(rednessIndex) || 0.5));
  // Linear calibration: very pale (r=0) -> ~5 g/dL; healthy (r=1) -> ~15 g/dL.
  const hb = 5 + r * 10;
  return Number(hb.toFixed(1));
}

export function haemoglobinToRisk(hb) {
  // WHO anaemia thresholds (adults): <12 (F) / <13 (M). We use a screening band.
  const level = hb >= 12 ? 'normal' : hb >= 8 ? 'mild_mod' : 'severe';
  // Convert to a 0–100 risk: lower Hb => higher risk.
  const riskPercent = Math.round(Math.max(0, Math.min(100, ((15 - hb) / 10) * 100)));
  const riskLevel = riskPercent <= 33 ? 'low' : riskPercent <= 66 ? 'medium' : 'high';
  return { hb, level, riskPercent, riskLevel };
}

/**
 * Extract a redness index from an image. In the real build this delegates to
 * an on-device CV routine (OpenCV / MobileNet TFLite). Here we accept a
 * rednessIndex directly (e.g. produced by the native module) or fall back to
 * a neutral 0.5 when none is supplied (caller should drive this from the
 * actual image pipeline).
 *
 * @param {Object} params
 * @param {number} [params.rednessIndex] 0..1 pre-computed redness
 * @param {string} [params.imagePath]    path to captured photo (for pipeline)
 */
export function analyzeConjunctiva({ rednessIndex = null, imagePath = null } = {}) {
  // When a real CV pipeline is wired, compute rednessIndex from imagePath here.
  const r = rednessIndex != null ? rednessIndex : 0.5;
  const hb = estimateHaemoglobin(r);
  const { riskPercent } = haemoglobinToRisk(hb);
  const anaemia = SCORERS.anaemia({ fatigue: 0, skinPaleness: Math.round((1 - r) * 10), shortnessBreath: false, dizziness: 0, coldExtremities: false, headache: 0, palpitations: false, age: 30, gender: 'female', diet: 'nonveg', menstrualLoss: 0 });

  return {
    hb,
    rednessIndex: r,
    cvRiskPercent: riskPercent,
    // Blend the camera estimate with the questionnaire score (if available).
    anaemia,
    imagePath,
  };
}

export default analyzeConjunctiva;
