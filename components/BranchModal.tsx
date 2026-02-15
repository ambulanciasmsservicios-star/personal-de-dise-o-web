
import React, { useState, useEffect, useRef } from 'react';
import { Branch } from '../types';
import { X, Save, MapPin, Search, Navigation, Maximize2, Loader2, Info } from 'lucide-react';
import L from 'leaflet';

interface BranchModalProps {
  branch: Partial<Branch> | null;
  onClose: () => void;
  onSave: (branch: Branch) => void;
}

const BranchModal: React.FC<BranchModalProps> = ({ branch, onClose, onSave }) => {
  const [formData, setFormData] = useState<Partial<Branch>>({
    name: '',
    address: '',
    latitude: -33.4489,
    longitude: -70.6693,
    radius: 100,
    ...branch
  });

  const [isSearching, setIsSearching] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const mapRef = useRef<HTMLDivElement>(null);
  const leafletMap = useRef<L.Map | null>(null);
  const markerRef = useRef<L.Marker | null>(null);
  const circleRef = useRef<L.Circle | null>(null);

  useEffect(() => {
    if (!mapRef.current || leafletMap.current) return;

    // Initialize Map
    const initialLat = formData.latitude || -33.4489;
    const initialLng = formData.longitude || -70.6693;

    leafletMap.current = L.map(mapRef.current).setView([initialLat, initialLng], 15);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors'
    }).addTo(leafletMap.current);

    // Marker
    markerRef.current = L.marker([initialLat, initialLng], { draggable: true }).addTo(leafletMap.current);
    
    // Circle for radius
    circleRef.current = L.circle([initialLat, initialLng], {
      color: '#ef4444',
      fillColor: '#fee2e2',
      fillOpacity: 0.3,
      radius: formData.radius || 100
    }).addTo(leafletMap.current);

    // Click on map
    leafletMap.current.on('click', async (e: L.LeafletMouseEvent) => {
      const { lat, lng } = e.latlng;
      updateLocation(lat, lng);
      await reverseGeocode(lat, lng);
    });

    // Marker drag
    markerRef.current.on('dragend', async (e) => {
      const marker = e.target;
      const position = marker.getLatLng();
      updateLocation(position.lat, position.lng);
      await reverseGeocode(position.lat, position.lng);
    });

    return () => {
      if (leafletMap.current) {
        leafletMap.current.remove();
        leafletMap.current = null;
      }
    };
  }, []);

  const updateLocation = (lat: number, lng: number) => {
    setFormData(prev => ({ ...prev, latitude: lat, longitude: lng }));
    if (markerRef.current) markerRef.current.setLatLng([lat, lng]);
    if (circleRef.current) circleRef.current.setLatLng([lat, lng]);
    if (leafletMap.current) leafletMap.current.panTo([lat, lng]);
  };

  const reverseGeocode = async (lat: number, lng: number) => {
    try {
      const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`);
      const data = await response.json();
      if (data.display_name) {
        setFormData(prev => ({ ...prev, address: data.display_name }));
      }
    } catch (err) {
      console.error("Geocoding error", err);
    }
  };

  const handleSearch = async () => {
    if (!formData.address || formData.address.length < 5) return;
    setIsSearching(true);
    try {
      const response = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(formData.address || '')}`);
      const data = await response.json();
      if (data && data.length > 0) {
        const { lat, lon } = data[0];
        const newLat = parseFloat(lat);
        const newLng = parseFloat(lon);
        updateLocation(newLat, newLng);
      }
    } catch (err) {
      console.error("Search error", err);
    } finally {
      setIsSearching(false);
    }
  };

  useEffect(() => {
    if (circleRef.current) {
      circleRef.current.setRadius(formData.radius || 100);
    }
  }, [formData.radius]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setTimeout(() => {
      onSave(formData as Branch);
      setIsSaving(false);
    }, 600);
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-300">
      <div className="bg-white w-full max-w-5xl rounded-[2.5rem] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300 flex flex-col md:flex-row max-h-[90vh]">
        
        {/* Form Side */}
        <div className="md:w-5/12 p-8 overflow-y-auto custom-scrollbar border-r border-slate-100">
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-indigo-600 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-indigo-200">
                <Navigation className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-xl font-black text-slate-900 uppercase tracking-tight">
                  {branch?.id ? 'Editar Sucursal' : 'Nueva Sucursal'}
                </h2>
                <p className="text-xs text-slate-500 font-medium tracking-tight">Parámetros de geocerca y ubicación.</p>
              </div>
            </div>
            <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-xl transition-all md:hidden">
              <X className="w-6 h-6" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Nombre de Sede</label>
              <input 
                required
                value={formData.name}
                onChange={e => setFormData({...formData, name: e.target.value})}
                placeholder="Ej. Centro Administrativo"
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all text-sm font-bold"
              />
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Dirección Postal / GPS</label>
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input 
                    required
                    value={formData.address}
                    onChange={e => setFormData({...formData, address: e.target.value})}
                    placeholder="Calle, Ciudad, País..."
                    className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all text-xs font-medium"
                  />
                </div>
                <button 
                  type="button" 
                  onClick={handleSearch}
                  disabled={isSearching}
                  className="px-4 bg-slate-900 text-white rounded-2xl hover:bg-slate-800 transition-all flex items-center justify-center"
                >
                  {isSearching ? <Loader2 className="w-4 h-4 animate-spin" /> : <Maximize2 className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Latitud</label>
                <input 
                  readOnly
                  value={formData.latitude?.toFixed(6)}
                  className="w-full px-4 py-3 bg-slate-100 border border-slate-200 rounded-2xl text-xs font-mono text-slate-500 cursor-not-allowed"
                />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Longitud</label>
                <input 
                  readOnly
                  value={formData.longitude?.toFixed(6)}
                  className="w-full px-4 py-3 bg-slate-100 border border-slate-200 rounded-2xl text-xs font-mono text-slate-500 cursor-not-allowed"
                />
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between items-center px-1">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Radio de Geocerca (Metros)</label>
                <span className="text-xs font-black text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-lg">{formData.radius}m</span>
              </div>
              <input 
                type="range"
                min="30"
                max="1000"
                step="10"
                value={formData.radius}
                onChange={e => setFormData({...formData, radius: parseInt(e.target.value)})}
                className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600 mt-2"
              />
              <p className="text-[9px] text-slate-400 font-medium italic">Radio permitido para marcaciones de asistencia mediante validación GPS.</p>
            </div>

            <div className="pt-6 flex gap-4">
              <button 
                type="button"
                onClick={onClose}
                className="flex-1 py-4 bg-slate-100 text-slate-600 rounded-2xl font-black uppercase text-[10px] tracking-widest hover:bg-slate-200 transition-all"
              >
                Cancelar
              </button>
              <button 
                type="submit"
                disabled={isSaving}
                className="flex-[2] py-4 bg-indigo-600 text-white rounded-2xl font-black uppercase text-[10px] tracking-widest shadow-xl shadow-indigo-100 hover:bg-indigo-700 transition-all flex items-center justify-center gap-2"
              >
                {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <><Save className="w-4 h-4" /> Guardar Sede</>}
              </button>
            </div>
          </form>
        </div>

        {/* Map Side */}
        <div className="md:w-7/12 bg-slate-100 relative min-h-[400px]">
          <div ref={mapRef} className="absolute inset-0 z-0"></div>
          
          <div className="absolute top-6 left-6 z-[20] flex flex-col gap-2">
             <div className="bg-white/90 backdrop-blur-md p-3 rounded-2xl border border-slate-200/50 shadow-lg flex items-center gap-3">
                <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse"></div>
                <span className="text-[10px] font-black uppercase tracking-widest text-slate-900">Perímetro Visual de Seguridad</span>
             </div>
          </div>

          <button 
            onClick={onClose}
            className="absolute top-6 right-6 z-[20] bg-white text-slate-600 p-3 rounded-2xl hover:bg-slate-50 transition-all shadow-xl hidden md:block"
          >
            <X className="w-6 h-6" />
          </button>

          <div className="absolute bottom-6 left-6 right-6 z-[20] flex justify-center">
             <div className="bg-white/80 backdrop-blur-md p-4 rounded-3xl border border-slate-200/50 shadow-2xl flex items-center gap-4 max-w-sm">
                <div className="p-2 bg-indigo-600 text-white rounded-xl shadow-lg">
                   <Info className="w-4 h-4" />
                </div>
                <p className="text-[9px] font-medium text-slate-600 leading-tight">
                  <span className="font-bold text-slate-900">TIP:</span> Haz click en cualquier lugar del mapa para mover la sede o arrastra el marcador principal.
                </p>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BranchModal;
