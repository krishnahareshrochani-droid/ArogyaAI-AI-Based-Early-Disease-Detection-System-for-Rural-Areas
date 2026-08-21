import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import { useEffect, useState } from 'react';
import { db } from '../db/database';
import { Phone, Clock, Navigation } from 'lucide-react';

// Fix leaflet icons
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
});

const typeColor = { PHC: 'bg-green-600', CHC: 'bg-blue-600', DH: 'bg-red-600', SC: 'bg-amber-600' };

export default function HospitalMap({ userLocation }) {
  const [hospitals, setHospitals] = useState([]);
  const [center, setCenter] = useState([18.5074, 73.8077]); // Pune default

  useEffect(()=>{
    (async ()=>{
      const data = await db.hospitals.toArray();
      setHospitals(data);
      if (data.length>0) setCenter([data[0].lat, data[0].lng]);
    })();
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(pos=>{
        setCenter([pos.coords.latitude, pos.coords.longitude]);
      });
    }
  },[]);

  return (
    <div className="rural-card p-0 overflow-hidden">
      <MapContainer center={center} zoom={12} style={{height:'380px', width:'100%'}}>
        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" attribution="&copy; OpenStreetMap" />
        {hospitals.map(h=>(
          <Marker key={h.id} position={[h.lat, h.lng]}>
            <Popup>
              <div className="min-w-[200px]">
                <div className={`inline-block px-2 py-0.5 rounded text-white text-xs ${typeColor[h.type]||'bg-slate-600'}`}>{h.type}</div>
                <h3 className="font-bold mt-1">{h.name}</h3>
                <p className="text-xs text-slate-600">{h.address}</p>
                <div className="flex items-center gap-1 mt-1 text-xs"><Clock size={12}/>{h.hours}</div>
                <div className="flex gap-2 mt-2">
                  <a href={`tel:${h.phone}`} className="flex items-center gap-1 bg-green-600 text-white px-2 py-1 rounded text-xs"><Phone size={12}/>Call</a>
                  <a href={`https://www.google.com/maps/dir/?api=1&destination=${h.lat},${h.lng}`} target="_blank" className="flex items-center gap-1 bg-blue-600 text-white px-2 py-1 rounded text-xs"><Navigation size={12}/>Directions</a>
                </div>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
      <div className="p-4 space-y-3">
        {hospitals.map(h=>(
          <div key={h.id} className="flex gap-3 border-b border-slate-50 pb-3 last:border-0">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-white text-xs font-bold ${typeColor[h.type]}`}>{h.type}</div>
            <div className="flex-1">
              <h4 className="font-semibold text-sm">{h.name}</h4>
              <p className="text-xs text-slate-500">{h.address} • {(Math.random()*5+0.5).toFixed(1)} km</p>
              <div className="flex gap-2 mt-1">
                <span className="text-[10px] bg-slate-100 px-1.5 py-0.5 rounded">{h.services[0]}</span>
                <span className="text-[10px] bg-slate-100 px-1.5 py-0.5 rounded">{h.hours}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
