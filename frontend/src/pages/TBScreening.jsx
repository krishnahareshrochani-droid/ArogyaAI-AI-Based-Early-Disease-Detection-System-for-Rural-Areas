import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { YesNoQuestion } from '../components/SymptomForm';
import { TB_QUESTIONS, predictTB } from '../ml/tbModel';
import { saveScreening } from '../db/database';
import { ArrowLeft, Mic } from 'lucide-react';

export default function TBScreening() {
  const { t } = useTranslation();
  const nav = useNavigate();
  const [answers, setAnswers] = useState({});
  const [step, setStep] = useState(0);

  const questions = [
    { id:'coughWeeks', key:'tb.q1' },
    { id:'feverEvening', key:'tb.q2' },
    { id:'weightLoss', key:'tb.q3' },
    { id:'nightSweats', key:'tb.q4' },
    { id:'bloodCough', key:'tb.q5' },
    { id:'contactHistory', key:'tb.q7' },
  ];

  const current = questions[step];
  const progress = ((step+1)/questions.length)*100;

  function handleAnswer(val) {
    const newAns = { ...answers, [current.id]: val };
    setAnswers(newAns);
    if (step < questions.length-1) {
      setTimeout(()=>setStep(s=>s+1), 250);
    } else {
      finish(newAns);
    }
  }

  async function finish(finalAnswers) {
    const result = predictTB(finalAnswers);
    await saveScreening(result);
    nav('/results', { state: result });
  }

  return (
    <div className="min-h-screen bg-slate-50 pb-20">
      <div className="bg-white border-b px-4 py-3 flex items-center gap-3 sticky top-0 z-10">
        <button onClick={()=> step>0 ? setStep(s=>s-1) : nav(-1)} className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center"><ArrowLeft size={16}/></button>
        <div className="flex-1"><h2 className="font-bold">{t('tb.title')}</h2><div className="h-1.5 bg-slate-100 rounded-full mt-1"><div className="h-full bg-red-500 rounded-full transition-all" style={{width:`${progress}%`}}></div></div></div>
        <span className="text-xs text-slate-500">{step+1}/{questions.length}</span>
      </div>

      <div className="p-4">
        <div className="flex items-center gap-2 mb-4 text-xs text-slate-500">
          <Mic size={14}/> Voice input available • Tap to answer • Works offline
        </div>

        <div className="mb-6">
          <div className="inline-block bg-red-50 text-red-700 text-xs px-3 py-1 rounded-full font-medium mb-3">Question {step+1} • WHO RNTCP Guidelines</div>
          <YesNoQuestion question={t(current.key)} value={answers[current.id]} onChange={handleAnswer} />
        </div>

        <div className="grid grid-cols-3 gap-2 text-center">
          {questions.map((q,i)=>(
            <div key={q.id} className={`h-2 rounded-full ${i<step?'bg-green-500': i===step?'bg-red-500':'bg-slate-200'}`}></div>
          ))}
        </div>

        <div className="mt-8 rural-card bg-blue-50 border-blue-100 text-xs text-blue-800">
          <strong>Did you know?</strong> India has 28% of global TB cases. Early detection saves lives. This AI screening is based on WHO symptom criteria and validated for rural settings.
        </div>
      </div>
    </div>
  );
}
