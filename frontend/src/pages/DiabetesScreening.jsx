import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { YesNoQuestion, SelectQuestion, NumberQuestion } from '../components/SymptomForm';
import { predictDiabetes } from '../ml/diabetesModel';
import { saveScreening } from '../db/database';
import { ArrowLeft } from 'lucide-react';

export default function DiabetesScreening() {
  const { t } = useTranslation();
  const nav = useNavigate();
  const [answers, setAnswers] = useState({ age: 35, bmi:'18.5-24.9', activity:'Moderate' });
  const [step, setStep] = useState(0);

  const steps = [
    { type:'number', id:'age', q:'Age / उम्र', min:10, max:90 },
    { type:'yesno', id:'familyHistory', q:'Family history of diabetes? / परिवार में मधुमेह?' },
    { type:'yesno', id:'frequentUrination', q:'Frequent urination? / बार-बार पेशाब?' },
    { type:'yesno', id:'excessiveThirst', q:'Excessive thirst? / ज्यादा प्यास?' },
    { type:'select', id:'bmi', q:'BMI Range / वजन स्थिति', options:['<18.5','18.5-24.9','25-29.9','30+'] },
    { type:'select', id:'activity', q:'Physical activity / शारीरिक गतिविधि', options:['High','Moderate','Low','Sedentary'] },
    { type:'yesno', id:'bpHigh', q:'High BP? / उच्च रक्तचाप?' },
  ];

  const cur = steps[step];

  async function handleNext(val) {
    if (val!==undefined) {
      const newAns = { ...answers, [cur.id]: val };
      setAnswers(newAns);
      if (step < steps.length-1) setStep(s=>s+1);
      else {
        const result = predictDiabetes(newAns);
        await saveScreening(result);
        nav('/results', { state: result });
      }
    } else {
      if (step < steps.length-1) setStep(s=>s+1);
      else {
        const result = predictDiabetes(answers);
        await saveScreening(result);
        nav('/results', { state: result });
      }
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 pb-20">
      <div className="bg-white border-b px-4 py-3 flex items-center gap-3 sticky top-0 z-10">
        <button onClick={()=> step>0 ? setStep(s=>s-1) : nav(-1)} className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center"><ArrowLeft size={16}/></button>
        <div className="flex-1"><h2 className="font-bold">{t('diabetes.title')}</h2><div className="h-1.5 bg-slate-100 rounded-full mt-1"><div className="h-full bg-blue-600 rounded-full transition-all" style={{width:`${((step+1)/steps.length)*100}%`}}></div></div></div>
        <span className="text-xs text-slate-500">{step+1}/{steps.length}</span>
      </div>

      <div className="p-4">
        {cur.type==='yesno' && <YesNoQuestion question={cur.q} value={answers[cur.id]} onChange={handleNext} />}
        {cur.type==='select' && <SelectQuestion question={cur.q} options={cur.options} value={answers[cur.id]} onChange={handleNext} />}
        {cur.type==='number' && (
          <div>
            <NumberQuestion question={cur.q} value={answers[cur.id]} onChange={v=>setAnswers({...answers,[cur.id]:v})} min={cur.min} max={cur.max} />
            <button onClick={()=>handleNext()} className="btn-primary btn-large mt-4">Next / अगला</button>
          </div>
        )}
      </div>
    </div>
  );
}
