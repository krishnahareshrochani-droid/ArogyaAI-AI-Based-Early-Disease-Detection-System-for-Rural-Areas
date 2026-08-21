import { useEffect, useState } from 'react';
import { db } from '../db/database';
import { ArrowLeft, Trash2, Download, Wifi, WifiOff } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { syncWithServer } from '../utils/offlineSync';

export default function History() {
  const nav = useNavigate();
  const [reports, setReports] = useState([]);
  const [syncing, setSyncing] = useState(false);

  useEffect(()=>{ load(); },[]);
  async function load(){ const data = await db.screenings.orderBy('timestamp').reverse().toArray(); setReports(data); }
  async function handleSync(){ setSyncing(true); const res = await syncWithServer(); setSyncing(false); alert(`Synced ${res.synced||0} reports`); load(); }
  async function clearAll(){ if (confirm('Delete all?')) { await db.screenings.clear(); load(); } }

  return (
    <div className="min-h-screen bg-slate-50 pb-20">
      <div className="bg-white border-b px-4 py-3 flex items-center gap-3 sticky top-0 z-10">
        <button onClick={()=>nav(-1)} className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center"><ArrowLeft size={16}/></button>
        <h2 className="font-bold flex-1">My Reports • {reports.length}</h2>
        <button onClick={handleSync} disabled={syncing} className="text-xs bg-cyan-700 text-white px-3 py-1.5 rounded-full">{syncing?'Syncing...':'Sync Now'}</button>
      </div>

      <div className="p-4 space-y-3">
        {reports.length===0 && <div className="rural-card text-center py-12 text-slate-500">No reports yet. Start screening!</div>}
        {reports.map(r=>(
          <div key={r.id} className="rural-card flex gap-3">
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-white font-bold text-xs ${r.riskLevel==='high'?'bg-red-600': r.riskLevel==='moderate'?'bg-amber-500':'bg-green-600'}`}>{r.riskPercent}%</div>
            <div className="flex-1">
              <div className="flex justify-between"><h4 className="font-bold text-sm">{r.disease}</h4><span className="text-[10px] text-slate-500">{new Date(r.timestamp).toLocaleDateString()}</span></div>
              <p className="text-xs"><span className={`px-2 py-0.5 rounded-full text-white text-[10px] ${r.riskLevel==='high'?'bg-red-600': r.riskLevel==='moderate'?'bg-amber-500':'bg-green-600'}`}>{r.riskLevel}</span> • {r.modelVersion}</p>
              <div className="flex items-center gap-1 mt-1 text-[10px] text-slate-500">{r.synced ? <><Wifi size={10}/>Synced</> : <><WifiOff size={10}/>Pending sync</>}</div>
            </div>
          </div>
        ))}

        {reports.length>0 && (
          <div className="flex gap-2 pt-4">
            <button onClick={clearAll} className="flex-1 bg-white border border-slate-200 rounded-xl py-3 text-sm flex items-center justify-center gap-2"><Trash2 size={14}/>Clear</button>
            <button onClick={()=>{ const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(reports)); const a=document.createElement('a'); a.href=dataStr; a.download='arogya_reports.json'; a.click(); }} className="flex-1 bg-slate-900 text-white rounded-xl py-3 text-sm flex items-center justify-center gap-2"><Download size={14}/>Export JSON</button>
          </div>
        )}

        <div className="rural-card bg-slate-900 text-white text-xs">
          <strong>Offline Architecture:</strong><br/>• Dexie IndexedDB = SQLite equivalent for web<br/>• Reports saved locally first<br/>• Background sync when online<br/>• Works on 2G / no internet<br/>• For React Native: same logic with expo-sqlite
        </div>
      </div>
    </div>
  );
}
