import HospitalMap from '../components/HospitalMap';
import { ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

export default function Hospitals() {
  const nav = useNavigate();
  const { t } = useTranslation();
  return (
    <div className="min-h-screen bg-slate-50 pb-20">
      <div className="bg-white border-b px-4 py-3 flex items-center gap-3 sticky top-0 z-10">
        <button onClick={()=>nav(-1)} className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center"><ArrowLeft size={16}/></button>
        <h2 className="font-bold">{t('hospitals.title')}</h2>
        <span className="ml-auto text-xs bg-green-50 text-green-700 px-2 py-1 rounded-full">5 centres • Offline cached</span>
      </div>
      <div className="p-4">
        <div className="bg-blue-50 border border-blue-100 rounded-xl p-3 text-xs text-blue-800 mb-4">
          📍 <strong>SIH Hack:</strong> Hardcoded PHCs for demo reliability. In production, connects to government GIS API. Map tiles cached for offline.
        </div>
        <HospitalMap />
      </div>
    </div>
  );
}
