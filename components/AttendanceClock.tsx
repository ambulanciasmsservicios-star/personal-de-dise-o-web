
import React, { useState, useRef, useEffect } from 'react';
import { Camera, MapPin, CheckCircle, ShieldAlert, Loader2 } from 'lucide-react';
import { User, Branch, Attendance } from '../types';

interface AttendanceClockProps {
  user: User;
  branch: Branch;
  onRecord: (type: 'in' | 'out', data: Partial<Attendance>) => void;
  activeAttendance: Attendance | null;
}

const AttendanceClock: React.FC<AttendanceClockProps> = ({ user, branch, onRecord, activeAttendance }) => {
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [photo, setPhoto] = useState<string | null>(null);
  const [location, setLocation] = useState<{lat: number, lng: number} | null>(null);
  const [distance, setDistance] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Helper: Haversine distance
  const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number) => {
    const R = 6371e3; // metres
    const φ1 = lat1 * Math.PI/180;
    const φ2 = lat2 * Math.PI/180;
    const Δφ = (lat2-lat1) * Math.PI/180;
    const Δλ = (lon2-lon1) * Math.PI/180;
    const a = Math.sin(Δφ/2) * Math.sin(Δφ/2) +
              Math.cos(φ1) * Math.cos(φ2) *
              Math.sin(Δλ/2) * Math.sin(Δλ/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
  };

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition((pos) => {
        const coords = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        setLocation(coords);
        const d = calculateDistance(coords.lat, coords.lng, branch.latitude, branch.longitude);
        setDistance(d);
      });
    }
  }, [branch]);

  const startCamera = async () => {
    setIsCameraActive(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      console.error("Camera error:", err);
      setIsCameraActive(false);
    }
  };

  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const ctx = canvasRef.current.getContext('2d');
      if (ctx) {
        canvasRef.current.width = videoRef.current.videoWidth;
        canvasRef.current.height = videoRef.current.videoHeight;
        ctx.drawImage(videoRef.current, 0, 0);
        const dataUrl = canvasRef.current.toDataURL('image/jpeg');
        setPhoto(dataUrl);
        // Stop stream
        const stream = videoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach(track => track.stop());
        setIsCameraActive(false);
      }
    }
  };

  const handleSubmit = async () => {
    if (!photo || !location) return;
    setLoading(true);
    
    const isOut = distance !== null && distance > branch.radius;
    const type = activeAttendance && !activeAttendance.clockOut ? 'out' : 'in';

    await new Promise(r => setTimeout(r, 1500)); // Simulate server
    
    onRecord(type, {
      photoIn: type === 'in' ? photo : activeAttendance?.photoIn,
      photoOut: type === 'out' ? photo : undefined,
      latIn: location.lat,
      lngIn: location.lng,
      isOutsidePerimeter: isOut,
      date: new Date().toISOString().split('T')[0],
      clockIn: type === 'in' ? new Date().toISOString() : activeAttendance?.clockIn,
      clockOut: type === 'out' ? new Date().toISOString() : undefined,
    });

    setPhoto(null);
    setLoading(false);
  };

  const isInRange = distance !== null && distance <= branch.radius;
  const isCheckedIn = activeAttendance && !activeAttendance.clockOut;

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
      <div className="p-6 border-b border-slate-100 bg-slate-50 flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Control de Asistencia</h2>
          <p className="text-sm text-slate-500">{isCheckedIn ? 'Registrar salida de jornada' : 'Registrar entrada de jornada'}</p>
        </div>
        <div className={`px-3 py-1 rounded-full text-xs font-bold flex items-center gap-2 ${isInRange ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>
          <MapPin className="w-3 h-3" />
          {isInRange ? 'En Perímetro' : 'Fuera de Rango'}
        </div>
      </div>

      <div className="p-6 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <div className="relative aspect-video bg-slate-900 rounded-xl overflow-hidden flex items-center justify-center border border-slate-200 shadow-inner">
              {!isCameraActive && !photo && (
                <button onClick={startCamera} className="flex flex-col items-center gap-2 text-slate-400 hover:text-white transition-colors">
                  <Camera className="w-12 h-12" />
                  <span className="text-sm font-medium">Activar Cámara</span>
                </button>
              )}
              {isCameraActive && (
                <div className="relative w-full h-full">
                  <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover" />
                  <button onClick={capturePhoto} className="absolute bottom-4 left-1/2 -translate-x-1/2 w-14 h-14 bg-white rounded-full border-4 border-slate-300 shadow-lg flex items-center justify-center hover:scale-110 active:scale-95 transition-all">
                    <div className="w-10 h-10 bg-indigo-600 rounded-full"></div>
                  </button>
                </div>
              )}
              {photo && (
                <div className="relative w-full h-full">
                  <img src={photo} className="w-full h-full object-cover" alt="Captured" />
                  <button onClick={() => setPhoto(null)} className="absolute top-2 right-2 bg-black/50 text-white p-2 rounded-full hover:bg-black/70">
                    <ShieldAlert className="w-4 h-4" />
                  </button>
                </div>
              )}
              <canvas ref={canvasRef} className="hidden" />
            </div>
            <p className="text-xs text-center text-slate-400 italic">Captura fotográfica obligatoria para validación biométrica.</p>
          </div>

          <div className="flex flex-col justify-center space-y-6">
            <div className="space-y-4">
              <div className="flex items-start gap-4">
                <div className="p-2 bg-indigo-100 text-indigo-600 rounded-lg">
                  <MapPin className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-sm font-medium text-slate-500">Ubicación de Referencia</p>
                  <p className="text-slate-900">{branch.name}</p>
                  <p className="text-xs text-slate-500">{branch.address}</p>
                </div>
              </div>
              
              <div className="flex items-start gap-4">
                <div className={`p-2 rounded-lg ${isInRange ? 'bg-emerald-100 text-emerald-600' : 'bg-amber-100 text-amber-600'}`}>
                  <ShieldAlert className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-sm font-medium text-slate-500">Estado de Perímetro</p>
                  <p className={isInRange ? 'text-emerald-700 font-medium' : 'text-amber-700 font-medium'}>
                    {isInRange ? 'Válido para marcación' : `Fuera de radio (${Math.round(distance || 0)}m de ${branch.radius}m)`}
                  </p>
                </div>
              </div>
            </div>

            <button
              onClick={handleSubmit}
              disabled={!photo || loading}
              className={`w-full py-4 rounded-xl font-bold text-white shadow-lg transition-all flex items-center justify-center gap-2 ${
                !photo || loading ? 'bg-slate-300 cursor-not-allowed' : 'bg-indigo-600 hover:bg-indigo-700 active:scale-[0.98]'
              }`}
            >
              {loading ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <>
                  {isCheckedIn ? 'Registrar Salida' : 'Registrar Entrada'}
                  <CheckCircle className="w-5 h-5" />
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AttendanceClock;
