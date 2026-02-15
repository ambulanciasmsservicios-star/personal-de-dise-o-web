
import React, { useState } from 'react';
import { Attendance } from '../types';
import { X, Save, Clock, Calendar, CheckCircle, Loader2, AlertCircle } from 'lucide-react';

interface AttendanceEditModalProps {
  attendance: Attendance;
  onClose: () => void;
  onSave: (updated: Attendance) => void;
}

const AttendanceEditModal: React.FC<AttendanceEditModalProps> = ({ attendance, onClose, onSave }) => {
  const [loading, setLoading] = useState(false);
  const [formDate, setFormDate] = useState(attendance.date);
  const [formInTime, setFormInTime] = useState(new Date(attendance.clockIn).toTimeString().slice(0, 5));
  const [formOutTime, setFormOutTime] = useState(attendance.clockOut ? new Date(attendance.clockOut).toTimeString().slice(0, 5) : '');
  const [status, setStatus] = useState<Attendance['status']>(attendance.status);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    await new Promise(r => setTimeout(r, 800));

    const updated: Attendance = {
      ...attendance,
      date: formDate,
      clockIn: new Date(`${formDate}T${formInTime}:00`).toISOString(),
      clockOut: formOutTime ? new Date(`${formDate}T${formOutTime}:00`).toISOString() : undefined,
      status: status
    };

    onSave(updated);
    setLoading(false);
  };

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-sm animate-in fade-in duration-300">
      <div className="bg-white w-full max-w-lg rounded-[2.5rem] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
        <div className="p-8 border-b border-slate-100 bg-slate-50 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-indigo-600 text-white rounded-2xl shadow-lg">
              <Clock className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-black text-slate-900 uppercase tracking-tight">Editar Asistencia</h2>
              <p className="text-xs text-slate-500 font-medium uppercase tracking-widest">Folio: {attendance.id.split('-').pop()}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-slate-200 rounded-xl transition-all">
            <X className="w-6 h-6 text-slate-400" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-8 space-y-6">
          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Fecha</label>
              <div className="relative">
                <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300" />
                <input 
                  type="date" 
                  value={formDate}
                  onChange={e => setFormDate(e.target.value)}
                  className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-bold outline-none" 
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Entrada</label>
                <input 
                  type="time" 
                  value={formInTime}
                  onChange={e => setFormInTime(e.target.value)}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-bold outline-none" 
                />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Salida</label>
                <input 
                  type="time" 
                  value={formOutTime}
                  onChange={e => setFormOutTime(e.target.value)}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-bold outline-none" 
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Estado de Marcación</label>
              <select 
                value={status}
                onChange={e => setStatus(e.target.value as any)}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-bold outline-none appearance-none"
              >
                <option value="present">Presente</option>
                <option value="late">Tardía</option>
                <option value="early_out">Salida Anticipada</option>
                <option value="no_shift">Sin Turno</option>
              </select>
            </div>
          </div>

          <div className="p-4 bg-amber-50 border border-amber-100 rounded-2xl flex items-start gap-3">
             <AlertCircle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
             <p className="text-[9px] font-bold text-amber-700 leading-tight uppercase tracking-widest">
               Al modificar este registro, se recalcularán automáticamente las horas para las liquidaciones de sueldo del periodo.
             </p>
          </div>

          <div className="flex gap-4 pt-4">
            <button 
              type="button"
              onClick={onClose}
              className="flex-1 py-4 bg-slate-100 text-slate-600 rounded-2xl font-black uppercase text-[10px] tracking-widest"
            >
              Cancelar
            </button>
            <button 
              type="submit"
              disabled={loading}
              className="flex-[2] py-4 bg-indigo-600 text-white rounded-2xl font-black uppercase text-[10px] tracking-widest shadow-xl shadow-indigo-100 flex items-center justify-center gap-2"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <><Save className="w-4 h-4" /> Guardar Cambios</>}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AttendanceEditModal;
