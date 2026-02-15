
import React, { useState, useRef, useEffect } from 'react';
// Added Clock to the lucide-react import list
import { Camera, MapPin, CheckCircle, ShieldAlert, Loader2, AlertTriangle, Plus, Clock } from 'lucide-react';
import { User, Branch, Attendance, AssignedShift, Shift } from '../types';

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
  const [assignedShift, setAssignedShift] = useState<{shift: Shift, assigned: AssignedShift} | null>(null);
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    // Detectar si el usuario tiene un turno hoy
    const events: AssignedShift[] = JSON.parse(localStorage.getItem('GIM_CALENDAR_EVENTS') || '[]');
    const shifts: Shift[] = JSON.parse(localStorage.getItem('GIM_SHIFTS') || '[]');
    const today = new Date().toISOString().split('T')[0];
    const assigned = events.find(e => e.userId === user.id && e.date === today);
    if (assigned) {
      const s = shifts.find(sh => sh.id === assigned.shiftId);
      if (s) setAssignedShift({ shift: s, assigned });
    }
  }, [user.id]);

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition((pos) => {
        const coords = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        setLocation(coords);
        if (branch) {
          const d = calculateDistance(coords.lat, coords.lng, branch.latitude, branch.longitude);
          setDistance(d);
        }
      });
    }
  }, [branch]);

  const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number) => {
    const R = 6371e3;
    const φ1 = lat1 * Math.PI/180;
    const φ2 = lat2 * Math.PI/180;
    const Δφ = (lat2-lat1) * Math.PI/180;
    const Δλ = (lon2-lon1) * Math.PI/180;
    const a = Math.sin(Δφ/2) * Math.sin(Δφ/2) + Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ/2) * Math.sin(Δλ/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
  };

  const startCamera = async () => {
    setIsCameraActive(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      if (videoRef.current) videoRef.current.srcObject = stream;
    } catch (err) {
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
        setPhoto(canvasRef.current.toDataURL('image/jpeg'));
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
    const now = new Date();

    // Lógica de estado de asistencia
    let status: Attendance['status'] = 'present';
    if (!assignedShift) {
      status = 'no_shift';
    } else if (type === 'in') {
      const [sh, sm] = assignedShift.shift.startTime.split(':').map(Number);
      const expected = new Date();
      expected.setHours(sh, sm, 0, 0);
      if (now.getTime() > expected.getTime() + 10 * 60000) status = 'late';
    }

    const attendanceData: Partial<Attendance> = {
      photoIn: type === 'in' ? photo : activeAttendance?.photoIn,
      photoOut: type === 'out' ? photo : undefined,
      latIn: location.lat,
      lngIn: location.lng,
      isOutsidePerimeter: isOut,
      date: now.toISOString().split('T')[0],
      clockIn: type === 'in' ? now.toISOString() : activeAttendance?.clockIn,
      clockOut: type === 'out' ? now.toISOString() : undefined,
      status: status,
      type: assignedShift ? 'NORMAL' : 'EXTRA',
      validationStatus: assignedShift ? 'VALIDADO' : 'PENDIENTE_VALIDACION'
    };

    await new Promise(r => setTimeout(r, 1000));
    onRecord(type, attendanceData);

    // Notificación simulada si es fuera de rango o tarde
    if (isOut || status === 'late') {
      console.log(`[ALERT]: Notificación enviada a Admin/Supervisor por marcación ${status === 'late' ? 'Tardía' : 'Fuera de Rango'}`);
    }

    setPhoto(null);
    setLoading(false);
  };

  const isInRange = distance !== null && distance <= branch.radius;
  const isCheckedIn = activeAttendance && !activeAttendance.clockOut;

  return (
    <div className="bg-white rounded-[2.5rem] shadow-sm border border-slate-200 overflow-hidden">
      <div className="p-8 border-b border-slate-100 bg-slate-50 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className={`p-3 rounded-2xl ${isCheckedIn ? 'bg-indigo-600' : 'bg-emerald-600'} text-white shadow-lg`}>
            <Clock className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-black text-slate-900 uppercase tracking-tight">Registro de Jornada</h2>
            <p className="text-sm text-slate-500 font-medium">Validación GPS + Reconocimiento Facial</p>
          </div>
        </div>
        <div className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest flex items-center gap-2 ${isInRange ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>
          <div className={`w-2 h-2 rounded-full ${isInRange ? 'bg-emerald-500' : 'bg-rose-500'} animate-pulse`}></div>
          {isInRange ? 'Perímetro OK' : 'Fuera de Rango'}
        </div>
      </div>

      <div className="p-8">
        {!assignedShift && (
          <div className="mb-8 p-6 bg-amber-50 border border-amber-100 rounded-[2rem] flex items-start gap-4">
            <div className="p-3 bg-amber-100 text-amber-600 rounded-2xl"><AlertTriangle className="w-6 h-6" /></div>
            <div className="flex-1">
              <h4 className="text-sm font-black text-amber-900 uppercase">Sin Turno Asignado</h4>
              <p className="text-xs text-amber-700 font-medium mt-1">Puedes registrar asistencia, pero el registro quedará como <b>EXTRA (PENDIENTE DE VALIDACIÓN)</b> hasta que solicites la aprobación.</p>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
          <div className="space-y-4">
            <div className="relative aspect-square bg-slate-900 rounded-[2rem] overflow-hidden shadow-2xl border border-slate-200">
               {!isCameraActive && !photo && (
                <button onClick={startCamera} className="w-full h-full flex flex-col items-center justify-center gap-4 text-slate-500 hover:text-white transition-all group">
                  <div className="p-6 bg-slate-800 rounded-full group-hover:scale-110 transition-transform"><Camera className="w-10 h-10" /></div>
                  <span className="text-xs font-black uppercase tracking-widest">Activar Sensor de Rostro</span>
                </button>
              )}
              {isCameraActive && (
                <div className="w-full h-full relative">
                  <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover grayscale" />
                  <div className="absolute inset-0 border-[40px] border-slate-900/40 pointer-events-none"></div>
                  <button onClick={capturePhoto} className="absolute bottom-6 left-1/2 -translate-x-1/2 w-16 h-16 bg-white rounded-full border-4 border-slate-300 shadow-xl flex items-center justify-center hover:scale-110 active:scale-95 transition-all">
                    <div className="w-12 h-12 bg-indigo-600 rounded-full"></div>
                  </button>
                </div>
              )}
              {photo && (
                <div className="w-full h-full relative">
                  <img src={photo} className="w-full h-full object-cover" />
                  <button onClick={() => setPhoto(null)} className="absolute top-4 right-4 bg-black/60 text-white p-3 rounded-2xl hover:bg-black/80"><Plus className="w-5 h-5 rotate-45" /></button>
                </div>
              )}
              <canvas ref={canvasRef} className="hidden" />
            </div>
          </div>

          <div className="flex flex-col justify-center gap-8">
            <div className="space-y-6">
               <div className="flex items-start gap-4 p-4 bg-slate-50 rounded-2xl border border-slate-100">
                 <div className="p-2.5 bg-white rounded-xl shadow-sm text-indigo-600"><MapPin className="w-5 h-5" /></div>
                 <div>
                   <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Sede de Operación</p>
                   <p className="text-sm font-bold text-slate-800">{branch.name}</p>
                 </div>
               </div>
               {assignedShift && (
                 <div className="flex items-start gap-4 p-4 bg-indigo-50/50 rounded-2xl border border-indigo-100">
                   <div className="p-2.5 bg-white rounded-xl shadow-sm text-indigo-600"><Clock className="w-5 h-5" /></div>
                   <div>
                     <p className="text-[10px] font-black text-indigo-400 uppercase tracking-widest">Turno Programado</p>
                     <p className="text-sm font-bold text-slate-800">{assignedShift.shift.startTime} - {assignedShift.shift.endTime}</p>
                   </div>
                 </div>
               )}
            </div>

            <button
              onClick={handleSubmit}
              disabled={!photo || loading}
              className={`w-full py-5 rounded-[1.5rem] font-black uppercase text-xs tracking-widest transition-all flex items-center justify-center gap-3 shadow-xl ${
                !photo || loading ? 'bg-slate-200 text-slate-400 cursor-not-allowed' : 
                isCheckedIn ? 'bg-slate-900 text-white hover:bg-slate-800' : 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-indigo-100'
              }`}
            >
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : (
                <>{isCheckedIn ? 'Cerrar Jornada' : 'Iniciar Jornada'} <CheckCircle className="w-5 h-5" /></>
              )}
            </button>

            {isCheckedIn && (
              <p className="text-center text-[10px] text-slate-400 font-bold uppercase tracking-[0.2em] animate-pulse">
                Sesión de trabajo activa • Protegido por GIM-Shield
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AttendanceClock;
