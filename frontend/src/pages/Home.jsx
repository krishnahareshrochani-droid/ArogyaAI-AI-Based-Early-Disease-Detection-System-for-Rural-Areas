import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { Activity, Droplets, Eye, MapPin, FileText, Users, AlertTriangle } from 'lucide-react';
import { useEffect, useState } from 'react';
import { db } from '../db/database';
import { loadAllModels } from '../ml/modelLoader';

export default function Home() {
  const { t } = useTranslation();
  const [stats, setStats] = useState({ total:0, high:0 });
  const [modelsReady, setModelsReady] = useState(false);

  useEffect(()=>{
    (async ()=>{
      const all = await db.screenings.toArray();
      setStats({ total: all.length, high: all.filter(s=>s.riskLevel==='high').length });
      const m = await loadAllModels();
      setModelsReady(m.allReady);
    })();
  },[]);

  const cards = [
    { to:'/tb', icon: Activity, title: t('home.checkTB'), color:'bg-red-500', desc:'Cough, fever, weight loss', sub:'2 min • WHO guidelines' },
    { to:'/diabetes', icon: Droplets, title: t('home.checkDiabetes'), color:'bg-blue-600', desc:'Sugar, BP, lifestyle', sub:'3 min • ADA score' },
    { to:'/anaemia', icon: Eye, title: t('home.checkAnaemia'), color:'bg-pink-600', desc:'Camera pallor detection', sub:'1 min • Vision AI' },
  ];

  return (
    <div className="pb-20">
      {/* Hero */}
      <div className="bg-gradient-to-br from-cyan-700 to-teal-800 text-white px-5 pt-6 pb-10 rounded-b-[2rem]">
        <h1 className="text-2xl font-bold">{t('home.greeting')} 👋</h1>
        <p className="text-cyan-100 mt-1 text-sm">{t('home.subtitle')}</p>
        
        <div className="grid grid-cols-3 gap-3 mt-6">
          <div className="bg-white/15 backdrop-blur rounded-2xl p-3 text-center">
            <div className="text-2xl font-bold">{stats.total}</div><div className="text-[10px] text-cyan-100">Screenings</div>
          </div>
          <div className="bg-white/15 backdrop-blur rounded-2xl p-3 text-center">
            <div className="text-2xl font-bold">{modelsReady?'✓':'...'}</div><div className="text-[10px] text-cyan-100">AI Ready</div>
          </div>
          <div className="bg-white/15 backdrop-blur rounded-2xl p-3 text-center">
            <div className="text-2xl font-bold">{stats.high}</div><div className="text-[10px] text-cyan-100">High Risk</div>
          </div>
        </div>

        <div className="mt-4 bg-amber-400 text-amber-900 rounded-xl px-3 py-2 flex items-center gap-2 text-xs font-medium">
          <AlertTriangle size={16}/> Offline-first • No internet needed • ASHA verified
        </div>
      </div>

      {/* Main Actions */}
      <div className="px-4 -mt-6 space-y-4">
        {cards.map(c=>(
          <Link key={c.to} to={c.to} className="rural-card flex gap-4 items-center hover:shadow-md transition active:scale-[0.98]">
            <div className={`w-14 h-14 ${c.color} rounded-2xl flex items-center justify-center text-white shadow-md`}>
              <c.icon size={26}/>
            </div>
            <div className="flex-1">
              <h3 className="font-bold text-slate-800">{c.title}</h3>
              <p className="text-xs text-slate-500">{c.desc}</p>
              <p className="text-[10px] text-cyan-700 mt-1 bg-cyan-50 inline-block px-2 py-0.5 rounded-full">{c.sub}</p>
            </div>
            <div className="text-slate-300">›</div>
          </Link>
        ))}

        <div className="grid grid-cols-2 gap-3">
          <Link to="/hospitals" className="rural-card bg-gradient-to-br from-emerald-50 to-teal-50 border-emerald-100 flex flex-col items-center py-5 text-center">
            <div className="w-10 h-10 bg-emerald-600 rounded-xl flex items-center justify-center text-white mb-2"><MapPin size={20}/></div>
            <span className="font-semibold text-sm">{t('home.findHospital')}</span>
            <span className="text-[10px] text-slate-500">5 PHCs near you</span>
          </Link>
          <Link to="/history" className="rural-card bg-gradient-to-br from-violet-50 to-indigo-50 border-violet-100 flex flex-col items-center py-5 text-center">
            <div className="w-10 h-10 bg-violet-600 rounded-xl flex items-center justify-center text-white mb-2"><FileText size={20}/></div>
            <span className="font-semibold text-sm">{t('home.myReports')}</span>
            <span className="text-[10px] text-slate-500">{stats.total} saved offline</span>
          </Link>
        </div>

        <Link to="/asha" className="rural-card bg-slate-900 text-white flex gap-3 items-center">
          <div className="w-12 h-12 bg-white/10 rounded-xl flex items-center justify-center"><Users/></div>
          <div className="flex-1"><h4 className="font-bold">{t('home.ashaMode')}</h4><p className="text-xs text-slate-400">Bulk screening, village dashboard</p></div>
          <span className="bg-white text-slate-900 text-xs px-3 py-1 rounded-full font-bold">ASHA</span>
        </Link>

        <div className="rural-card border-red-200 bg-red-50">
          <div className="flex gap-3">
            <div className="w-10 h-10 bg-red-600 rounded-xl flex items-center justify-center text-white font-bold">108</div>
            <div><h4 className="font-bold text-red-800">Emergency Help</h4><p className="text-xs text-red-600">Call 108 for ambulance • 104 health helpline</p></div>
          </div>
        </div>
      </div>
    </div>
  );
}
