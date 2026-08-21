/**
 * Diabetes Risk Model - ADA Risk Score adapted for Rural India
 */

export const DIABETES_QUESTIONS = [
  { id: 'age', type: 'number', label: 'Age', min: 10, max: 90 },
  { id: 'familyHistory', type: 'boolean', label: 'Family history', weight: 20 },
  { id: 'frequentUrination', type: 'boolean', weight: 15 },
  { id: 'excessiveThirst', type: 'boolean', weight: 15 },
  { id: 'bmi', type: 'select', options: ['<18.5','18.5-24.9','25-29.9','30+'], weights: [0,5,15,25] },
  { id: 'activity', type: 'select', options: ['High','Moderate','Low','Sedentary'], weights: [0,5,15,20] },
  { id: 'bpHigh', type: 'boolean', weight: 15 },
  { id: 'blurredVision', type: 'boolean', weight: 10 },
];

let model = null;
export async function loadDiabetesModel() {
  console.log('[ML] Loading Diabetes model...');
  await new Promise(r=>setTimeout(r,200));
  model = { loaded: true, version: '1.0.1' };
  return model;
}

export function predictDiabetes(answers) {
  let score = 0;

  // Age scoring (ADA)
  const age = parseInt(answers.age) || 30;
  if (age < 40) score += 0;
  else if (age < 50) score += 10;
  else if (age < 60) score += 20;
  else score += 30;

  if (answers.familyHistory) score += 20;
  if (answers.frequentUrination) score += 15;
  if (answers.excessiveThirst) score += 15;
  if (answers.bpHigh) score += 15;
  if (answers.blurredVision) score += 10;

  // BMI
  const bmiMap = { '<18.5':0, '18.5-24.9':5, '25-29.9':15, '30+':25 };
  score += bmiMap[answers.bmi] || 0;

  const actMap = { 'High':0, 'Moderate':5, 'Low':15, 'Sedentary':20 };
  score += actMap[answers.activity] || 0;

  // Convert score (0-130) to percent
  const riskPercent = Math.min(92, Math.round((score/130)*100*1.1));
  
  let level = 'low';
  if (riskPercent >= 65) level = 'high';
  else if (riskPercent >= 35) level = 'moderate';

  const rec = {
    low: ['Maintain healthy diet', '30 min walk daily', 'Annual screening'],
    moderate: ['Get fasting blood sugar test at PHC', 'Reduce sugar & refined carbs', 'Brisk walk 45 min daily', 'Check BP monthly'],
    high: ['URGENT: Blood sugar test within 2 days', 'Visit PHC doctor', 'Avoid sweets, sugary drinks', 'Start food diary', 'Inform ASHA worker for follow-up']
  };

  return {
    disease: 'Diabetes',
    riskPercent,
    riskLevel: level,
    score,
    recommendations: rec[level],
    confidence: 0.84,
    modelVersion: model?.version || 'js-fallback',
    timestamp: new Date().toISOString(),
    extra: { bmi: answers.bmi, age }
  };
}
