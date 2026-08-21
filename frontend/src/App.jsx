import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { useEffect } from 'react';
import './i18n/config';
import Header from './components/Header';
import Home from './pages/Home';
import TBScreening from './pages/TBScreening';
import DiabetesScreening from './pages/DiabetesScreening';
import AnaemiaScreening from './pages/AnaemiaScreening';
import Results from './pages/Results';
import Hospitals from './pages/Hospitals';
import History from './pages/History';
import ASHADashboard from './pages/ASHADashboard';
import { seedHospitals } from './db/database';
import { loadAllModels } from './ml/modelLoader';

export default function App() {
  useEffect(()=>{
    seedHospitals();
    loadAllModels();
    // Register SW for offline
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(()=>{});
    }
  },[]);

  return (
    <BrowserRouter>
      <div className="max-w-md mx-auto bg-white min-h-screen shadow-2xl relative overflow-hidden border-x border-slate-100">
        <Header />
        <Routes>
          <Route path="/" element={<Home/>} />
          <Route path="/tb" element={<TBScreening/>} />
          <Route path="/diabetes" element={<DiabetesScreening/>} />
          <Route path="/anaemia" element={<AnaemiaScreening/>} />
          <Route path="/results" element={<Results/>} />
          <Route path="/hospitals" element={<Hospitals/>} />
          <Route path="/history" element={<History/>} />
          <Route path="/asha" element={<ASHADashboard/>} />
        </Routes>

        {/* Demo banner for judges */}
        <div className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md bg-slate-900 text-white text-[10px] px-3 py-2 flex justify-between items-center z-50">
          <span>🏆 SIH 2025 • Ministry of Health • Offline PWA • TFLite Ready</span>
          <span className="bg-white text-black px-2 py-0.5 rounded-full font-bold">DEMO</span>
        </div>
      </div>
    </BrowserRouter>
  );
}
