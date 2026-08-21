import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import CameraCapture from '../components/CameraCapture';
import { predictAnaemiaFromImage, predictAnaemiaQuestionnaire } from '../ml/anaemiaModel';
import { saveScreening } from '../db/database';
import { ArrowLeft } from 'lucide-react';
import { YesNoQuestion } from '../components/SymptomForm';

export default function AnaemiaScreening() {
  const { t } = useTranslation();
  const nav = useNavigate();
  const [mode, setMode] = useState('camera'); // camera | questionnaire
  const [answers, setAnswers] = useState({});
  const [qStep, setQStep] = useState(0);

  const qList = [
    { id:'fatigue', q:'Constant fatigue? / लगातार थकान?' },
    { id:'paleSkin', q:'Pale skin / nails? / पीली त्वचा?' },
    { id:'breathlessness', q:'Breathlessness? / सांस फूलना?' },
    { id:'dizziness', q:'Dizziness? / चक्कर आना?' },
  ];

  async function handleImage(canvas) {
    const result = predictAnaemiaFromImage(canvas);
    await saveScreening(result);
    nav('/results', { state: result });
  }

  async function handleQAnswer(val) {
    const cur = qList[qStep];
    const newAns = { ...answers, [cur.id]: val };
    setAnswers(newAns);
    if (qStep < qList.length-1) setQStep(s=>s+1);
    else {
      const res = predictAnaemiaQuestionnaire(newAns);
      await saveScreening(res);
      nav('/results', { state: res });
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 pb-20">
      <div className="bg-white border-b px-4 py-3 flex items-center gap-3 sticky top-0 z-10">
        <button onClick={()=>nav(-1)} className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center"><ArrowLeft size={16}/></button>
        <h2 className="font-bold flex-1">{t('anaemia.title')}</h2>
        <div className="flex bg-slate-100 rounded-full p-1 text-xs">
          <button onClick={()=>setMode('camera')} className={`px-3 py-1 rounded-full ${mode==='camera'?'bg-white shadow font-semibold':''}`}>Camera</button>
          <button onClick={()=>setMode('questionnaire')} className={`px-3 py-1 rounded-full ${mode==='questionnaire'?'bg-white shadow font-semibold':''}`}>Q&A</button>
        </div>
      </div>

      <div className="p-4">
        {mode==='camera' ? (
          <>
            <div className="bg-pink-50 border border-pink-100 rounded-xl p-3 text-xs text-pink-800 mb-4">
              📸 <strong>{t('anaemia.instruction')}</strong><br/>AI will analyze conjunctiva pallor offline using OpenCV color analysis (simulated with canvas).
            </div>
            <CameraCapture onCapture={handleImage} />
          </>
        ) : (
          <div>
            <div className="mb-2 text-xs text-slate-500">Question {qStep+1}/{qList.length} • No camera needed</div>
            <YesNoQuestion question={qList[qStep].q} value={answers[qList[qStep].id]} onChange={handleQAnswer} />
          </div>
        )}
      </div>
    </div>
  );
}
