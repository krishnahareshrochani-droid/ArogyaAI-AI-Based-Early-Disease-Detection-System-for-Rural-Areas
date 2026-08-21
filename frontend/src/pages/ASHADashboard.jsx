import { useEffect, useState } from 'react';
import { db } from '../db/database';
import { ArrowLeft, Users, TrendingUp, AlertTriangle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function ASHADashboard() {
  const nav = useNavigate();
  const [reports, setReports] = useState([]);
  const [villageFilter, setVillageFilter] = useState('All');

  useEffect(()=>{ db.screenings.toArray().then(setReports); },[]);

  const villages = ['All', ...new Set(reports.map(r=>r.village || 'Pirangut'))];
  const filtered = villageFilter==='All' ? reports : reports.filter(r=>(r.village||'Pirangut')===villageFilter);
  const highRisk = filtered.filter(r=>r.riskLevel==='high').length;

  return (
    <div className="min-h-screen bg-slate-50 pb-20">
      <div className="bg-slate-900 text-white px-4 py-4 sticky top-0 z-10">
        <div className="flex items-center gap-3">
          <button onClick={()=>nav(-1)} className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center"><ArrowLeft size={16}/></button>
          <div><h2 className="font-bold">ASHA Worker Dashboard</h2><p className="text-xs text-slate-400">Bulk screening • Village wise</p></div>
        </div>
      </div>

      <div className="p-4 space-y-4">
        <div className="grid grid-cols-3 gap-3">
          <div className="rural-card text-center"><div className="text-xl font-bold">{filtered.length}</div><div className="text-[10px] text-slate-500">Total Screened</div></div>
          <div className="rural-card text-center bg-red-50 border-red-100"><div className="text-xl font-bold text-red-600">{highRisk}</div><div className="text-[10px] text-red-600">High Risk</div></div>
          <div className="rural-card text-center"><div className="text-xl font-bold">3</div><div className="text-[10px] text-slate-500">Villages</div></div>
        </div>

        <div className="flex gap-2 overflow-auto">
          {villages.map(v=>(
            <button key={v} onClick={()=>setVillageFilter(v)} className={`px-4 py-2 rounded-full text-xs whitespace-nowrap ${villageFilter===v?'bg-slate-900 text-white':'bg-white border'}`}>{v}</button>
          ))}
        </div>

        <div className="rural-card">
          <h3 className="font-bold flex items-center gap-2"><TrendingUp size={16}/> Risk Distribution</h3>
          <div className="mt-3 space-y-2">
            {['high','moderate','low'].map(level=>{
              const count = filtered.filter(r=>r.riskLevel===level).length;
              const pct = filtered.length ? (count/filtered.length)*100 : 0;
              return (
                <div key={level} className="flex items-center gap-2 text-xs">
                  <span className="w-16 capitalize">{level}</span>
                  <div className="flex-1 h-2 bg-slate-100 rounded-full"><div className={`h-full rounded-full ${level==='high'?'bg-red-500': level==='moderate'?'bg-amber-500':'bg-green-500'}`} style={{width:`${pct}%`}}></div></div>
                  <span>{count}</span>
                </div>
              );
            })}
          </div>
        </div>

        {highRisk>0 && (
          <div className="rural-card bg-red-600 text-white">
            <div className="flex gap-2"><AlertTriangle/><div><h4 className="font-bold">Action Required: {highRisk} high-risk cases</h4><p className="text-xs text-red-100 mt-1">Escort to PHC within 24h. Inform MO. Track CBNAAT results.</p></div></div>
          </div>
        )}

        <div className="space-y-2">
          {filtered.slice(0,20).map(r=>(
            <div key={r.id} className="rural-card flex gap-3 py-3">
              <div className="w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center text-xs">👤</div>
              <div className="flex-1"><h4 className="font-semibold text-sm">{r.disease} • {r.riskPercent}%</h4><p className="text-xs text-slate-500">{new Date(r.timestamp).toLocaleString()} • Pirangut village</p></div>
              <span className={`text-[10px] px-2 py-1 rounded-full h-fit text-white ${r.riskLevel==='high'?'bg-red-600':'bg-slate-600'}`}>{r.riskLevel}</span>
            </div>
          ))}
        </div>

        <div className="rural-card bg-cyan-50 border-cyan-100 text-xs text-cyan-800">
          <strong>ASHA Mode Features:</strong><br/>• Offline bulk screening of 50+ villagers<br/>• Village-wise filter<br/>• Auto-sync to PHC server when online<br/>• Priority list for high-risk<br/>• Works on ₹7000 Android phone
        </div>
      </div>
    </div>
  );
}
