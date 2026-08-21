import { useState } from 'react';
import { ChevronRight } from 'lucide-react';

export function YesNoQuestion({ question, value, onChange }) {
  return (
    <div className="rural-card">
      <p className="font-medium text-slate-800 mb-4 text-[15px]">{question}</p>
      <div className="grid grid-cols-2 gap-3">
        <button onClick={()=>onChange(true)} className={`py-3 rounded-xl font-semibold border-2 transition ${value===true?'bg-green-600 text-white border-green-600':'bg-white border-slate-200 text-slate-700'}`}>✓ Yes / हाँ</button>
        <button onClick={()=>onChange(false)} className={`py-3 rounded-xl font-semibold border-2 transition ${value===false?'bg-slate-800 text-white border-slate-800':'bg-white border-slate-200 text-slate-700'}`}>✕ No / नहीं</button>
      </div>
    </div>
  );
}

export function SelectQuestion({ question, options, value, onChange }) {
  return (
    <div className="rural-card">
      <p className="font-medium mb-3">{question}</p>
      <div className="grid gap-2">
        {options.map(opt=>(
          <button key={opt} onClick={()=>onChange(opt)} className={`text-left px-4 py-3 rounded-xl border flex justify-between items-center ${value===opt?'bg-cyan-700 text-white border-cyan-700':'bg-white border-slate-200'}`}>
            <span>{opt}</span>{value===opt && <ChevronRight size={16}/>}
          </button>
        ))}
      </div>
    </div>
  );
}

export function NumberQuestion({ question, value, onChange, min, max }) {
  return (
    <div className="rural-card">
      <p className="font-medium mb-3">{question}</p>
      <input type="range" min={min} max={max} value={value||min} onChange={e=>onChange(parseInt(e.target.value))} className="w-full accent-cyan-700" />
      <div className="flex justify-between text-sm text-slate-500 mt-1"><span>{min}</span><span className="font-bold text-cyan-700 text-lg">{value||min}</span><span>{max}</span></div>
    </div>
  );
}
