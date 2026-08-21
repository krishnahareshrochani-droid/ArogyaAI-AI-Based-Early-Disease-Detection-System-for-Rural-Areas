import { loadTBModel } from './tbModel';
import { loadDiabetesModel } from './diabetesModel';
import { loadAnaemiaModel } from './anaemiaModel';

export async function loadAllModels() {
  console.log('[ML] Initializing all models...');
  const results = await Promise.allSettled([
    loadTBModel(),
    loadDiabetesModel(),
    loadAnaemiaModel()
  ]);
  console.log('[ML] Models loaded:', results);
  return {
    tb: results[0].status==='fulfilled',
    diabetes: results[1].status==='fulfilled',
    anaemia: results[2].status==='fulfilled',
    allReady: results.every(r=>r.status==='fulfilled')
  };
}
