import { useTranslation } from 'react-i18next';
import { languages } from '../i18n/config';
import { Wifi, WifiOff, HeartPulse } from 'lucide-react';
import { useState, useEffect } from 'react';

export default function Header() {
  const { i18n, t } = useTranslation();
  const [online, setOnline] = useState(navigator.onLine);
  const [showLang, setShowLang] = useState(false);

  useEffect(()=>{
    const on = ()=>setOnline(true);
    const off = ()=>setOnline(false);
    window.addEventListener('online', on);
    window.addEventListener('offline', off);
    return ()=>{ window.removeEventListener('online', on); window.removeEventListener('offline', off); }
  },[]);

  return (
    <header className="sticky top-0 z-50 bg-white/90 backdrop-blur border-b border-slate-100 px-4 py-3 flex items-center justify-between">
      <div className="flex items-center gap-2">
        <div className="w-9 h-9 bg-cyan-700 rounded-xl flex items-center justify-center text-white font-bold">A</div>
        <div>
          <h1 className="font-bold text-cyan-800 leading-none">{t('appName')}</h1>
          <p className="text-[10px] text-slate-500">{t('tagline')}</p>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <div className={`flex items-center gap-1 text-[11px] px-2 py-1 rounded-full ${online?'bg-green-50 text-green-700':'bg-red-50 text-red-700'}`}>
          {online ? <Wifi size={14}/> : <WifiOff size={14}/>}
          {online ? t('online') : t('offline')}
        </div>
        <div className="relative">
          <button onClick={()=>setShowLang(!showLang)} className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-sm">
            {languages.find(l=>l.code===i18n.language)?.native.slice(0,2) || 'En'}
          </button>
          {showLang && (
            <div className="absolute right-0 top-10 bg-white shadow-xl rounded-xl border w-48 max-h-64 overflow-auto z-50">
              {languages.map(l=>(
                <button key={l.code} onClick={()=>{ i18n.changeLanguage(l.code); localStorage.setItem('arogya-lang', l.code); setShowLang(false); }} className={`w-full text-left px-4 py-2.5 hover:bg-cyan-50 flex justify-between ${i18n.language===l.code?'bg-cyan-50 font-semibold':''}`}>
                  <span>{l.native}</span><span className="text-xs text-slate-400">{l.code}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
