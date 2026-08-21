import { useRef, useState, useEffect } from 'react';
import { Camera, Upload, Scan } from 'lucide-react';

export default function CameraCapture({ onCapture }) {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const [stream, setStream] = useState(null);
  const [mode, setMode] = useState('camera'); // camera | upload
  const [preview, setPreview] = useState(null);

  useEffect(()=>{
    if (mode==='camera') startCamera();
    return ()=>stopCamera();
  },[mode]);

  async function startCamera() {
    try {
      const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' } });
      setStream(s);
      if (videoRef.current) videoRef.current.srcObject = s;
    } catch(e){ console.error(e); setMode('upload'); }
  }
  function stopCamera(){ if (stream) stream.getTracks().forEach(t=>t.stop()); }

  function capturePhoto() {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(video,0,0);
    const dataUrl = canvas.toDataURL('image/jpeg');
    setPreview(dataUrl);
    onCapture(canvas, dataUrl);
  }

  function handleUpload(e) {
    const file = e.target.files[0];
    if (!file) return;
    const img = new Image();
    img.onload = ()=>{
      const canvas = canvasRef.current;
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img,0,0);
      setPreview(canvas.toDataURL('image/jpeg'));
      onCapture(canvas, canvas.toDataURL('image/jpeg'));
    };
    img.src = URL.createObjectURL(file);
  }

  return (
    <div className="rural-card">
      <div className="flex gap-2 mb-4">
        <button onClick={()=>setMode('camera')} className={`flex-1 py-2 rounded-xl text-sm font-medium ${mode==='camera'?'bg-cyan-700 text-white':'bg-slate-100'}`}><Camera size={16} className="inline mr-1"/>Camera</button>
        <button onClick={()=>setMode('upload')} className={`flex-1 py-2 rounded-xl text-sm font-medium ${mode==='upload'?'bg-cyan-700 text-white':'bg-slate-100'}`}><Upload size={16} className="inline mr-1"/>Upload</button>
      </div>

      {mode==='camera' ? (
        <div className="relative bg-black rounded-2xl overflow-hidden aspect-[4/3]">
          <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover" />
          <div className="absolute inset-0 border-2 border-dashed border-white/30 m-8 rounded-xl pointer-events-none flex items-center justify-center">
            <span className="bg-black/50 text-white text-xs px-2 py-1 rounded">Place eyelid / nail in frame</span>
          </div>
          <button onClick={capturePhoto} className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-white text-black w-14 h-14 rounded-full flex items-center justify-center shadow-xl">
            <div className="w-10 h-10 border-2 border-black rounded-full"></div>
          </button>
        </div>
      ) : (
        <label className="block border-2 border-dashed border-slate-300 rounded-2xl p-8 text-center cursor-pointer hover:border-cyan-500">
          <Upload className="mx-auto mb-2 text-slate-400" />
          <span className="text-sm text-slate-600">Upload eyelid / nail photo</span>
          <input type="file" accept="image/*" className="hidden" onChange={handleUpload} />
        </label>
      )}

      <canvas ref={canvasRef} className="hidden" />

      {preview && (
        <div className="mt-4">
          <img src={preview} alt="preview" className="w-full rounded-xl max-h-64 object-contain bg-slate-50" />
          <div className="mt-2 flex items-center gap-2 text-xs text-cyan-700 bg-cyan-50 p-2 rounded-lg"><Scan size={14}/>Image captured - analyzing pallor...</div>
        </div>
      )}

      <div className="mt-4 bg-amber-50 border border-amber-200 rounded-xl p-3 text-xs text-amber-800">
        <strong>Tip for accurate result:</strong> Use natural daylight, no flash. Pull lower eyelid gently. Keep camera 10-15cm away. Works offline.
      </div>
    </div>
  );
}
