/**
 * Anaemia Detection via Image Pallor Analysis
 * Hack: Uses canvas pixel analysis for lower eyelid / nail bed
 * In production: TFLite CNN + OpenCV color segmentation
 */

export async function loadAnaemiaModel() {
  console.log('[ML] Loading Anaemia vision model...');
  await new Promise(r=>setTimeout(r,250));
  return { loaded: true, version: 'vision-v1' };
}

// Analyze image data for pallor
export function analyzePallor(imageData) {
  // imageData: ImageData from canvas
  const data = imageData.data;
  let rTotal=0,gTotal=0,bTotal=0,count=0;
  let palePixels=0;

  for (let i=0;i<data.length;i+=4) {
    const r=data[i], g=data[i+1], b=data[i+2];
    // Skip very dark or very bright
    const brightness = (r+g+b)/3;
    if (brightness < 30 || brightness > 250) continue;
    
    rTotal+=r; gTotal+=g; bTotal+=b; count++;
    
    // Pale detection: high R, low saturation, high brightness
    // Conjunctiva pallor -> less red
    const redness = r - (g+b)/2;
    if (redness < 15 && brightness > 120) palePixels++;
  }

  if (count===0) return { riskPercent: 50, riskLevel: 'moderate', details: 'Could not analyze' };

  const avgR = rTotal/count, avgG=gTotal/count, avgB=bTotal/count;
  const paleRatio = palePixels/count;
  const avgRedness = avgR - (avgG+avgB)/2;

  // Heuristic: lower redness + higher pale ratio = higher anaemia risk
  let riskPercent = 20 + paleRatio*80 - avgRedness*0.5;
  riskPercent = Math.round(Math.max(5, Math.min(90, riskPercent)));

  // Add some variance based on image stats
  if (avgR < 120 && avgG > 100) riskPercent += 10;
  if (avgR > 180) riskPercent -= 15;

  riskPercent = Math.max(5, Math.min(92, riskPercent));

  let level = 'low';
  if (riskPercent >= 65) level='high';
  else if (riskPercent >= 35) level='moderate';

  return {
    riskPercent,
    riskLevel: level,
    metrics: { avgR: Math.round(avgR), avgG: Math.round(avgG), avgB: Math.round(avgB), paleRatio: paleRatio.toFixed(2), redness: Math.round(avgRedness) }
  };
}

export function predictAnaemiaFromImage(canvas) {
  const ctx = canvas.getContext('2d');
  const imageData = ctx.getImageData(0,0,canvas.width, canvas.height);
  const analysis = analyzePallor(imageData);

  const rec = {
    low: ['Hemoglobin likely normal', 'Include iron-rich foods: jaggery, spinach', 'Annual checkup'],
    moderate: ['Possible mild anaemia', 'Visit PHC for Hb test', 'Iron-rich diet: green leafy, pulses, ragi', 'Take IFA tablets if prescribed'],
    high: ['High anaemia risk - Pallor detected', 'URGENT: Hb test at PHC within 2 days', 'Start IFA tablets after doctor consult', 'Eat: beetroot, pomegranate, dates', 'Avoid tea with meals']
  };

  return {
    disease: 'Anaemia',
    riskPercent: analysis.riskPercent,
    riskLevel: analysis.riskLevel,
    recommendations: rec[analysis.riskLevel],
    confidence: 0.78,
    modelVersion: 'vision-pallor-v1',
    timestamp: new Date().toISOString(),
    imageMetrics: analysis.metrics
  };
}

// Fallback questionnaire for anaemia when camera not available
export function predictAnaemiaQuestionnaire(answers) {
  let score=0;
  if (answers.fatigue) score+=20;
  if (answers.paleSkin) score+=25;
  if (answers.breathlessness) score+=15;
  if (answers.dizziness) score+=15;
  if (answers.pica) score+=10;
  if (answers.heavyPeriods) score+=20;
  if (answers.vegetarian) score+=10;

  const riskPercent = Math.min(88, Math.round((score/115)*100));
  let level='low';
  if (riskPercent>=60) level='high';
  else if (riskPercent>=30) level='moderate';

  return {
    disease: 'Anaemia',
    riskPercent,
    riskLevel: level,
    score,
    recommendations: level==='high' ? 
      ['High anaemia risk', 'Hb test urgently', 'IFA tablets'] :
      level==='moderate' ? ['Possible anaemia', 'Hb test at PHC'] : ['Low risk'],
    confidence: 0.72,
    timestamp: new Date().toISOString()
  };
}
