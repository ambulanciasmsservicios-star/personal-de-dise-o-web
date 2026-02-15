
import React, { useState } from 'react';
import { User, Attendance } from '../types';
import { Shield, Clock, Check, Loader2, User as UserIcon, Search, Calendar, ChevronRight, AlertCircle } from 'lucide-react';

interface AdminAttendanceProps {
  users: User[];
  adminUser: User;
  onRecordManual: (attendanceData: Partial<Attendance>) => void;
}

const AdminAttendance: React.FC<AdminAttendanceProps> = ({ users, adminUser, onRecordManual }) => {
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState<string>('');
  
  // Form State
  const [formDate, setFormDate] = useState(new Date().toISOString().split('T')[0]);
  const [formInTime, setFormInTime] = useState('08:00');
  const [formOutTime, setFormOutTime] = useState('');
  const [isExtra, setIsExtra] = useState(false);

  const filtered = users.filter(u => 
    `${u.firstName} ${u.lastName} ${u.dni}`.toLowerCase().includes(search.toLowerCase()) && u.status === 'active'
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUserId) return;
    
    setLoading(true);
    await new Promise(r => setTimeout(r, 1000));

    const clockIn = new Date(`${formDate}T${formInTime}:00`);
    const clockOut = formOutTime ? new Date(`${formDate}T${formOutTime}:00`) : undefined;

    const manualData: Partial<Attendance> = {
      userId: selectedUserId,
      date: formDate,
      clockIn: clockIn.toISOString(),
      clockOut: clockOut?.toISOString(),
      latIn: 0,
      lngIn: 0,
      isOutsidePerimeter: false,
      status: 'present',
      type: isExtra ? 'EXTRA' : 'NORMAL',
      validationStatus: 'VALIDADO',
      registeredById: adminUser.id,
      registeredByName: `${adminUser.firstName} ${adminUser.lastName}`
    };

    onRecordManual(manualData);
    setLoading(false);
    
    // Reset form partially
    setSelectedUserId('');
    setFormOutTime('');
    alert('Asistencia registrada correctamente por vía administrativa.');
  };

  const selectedUser = users.find(u => u.id === selectedUserId);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 animate-in fade-in duration-500">
      {/* Selector de Personal */}
      <div className="lg:col-span-1 bg-white rounded-[2.5rem] border border-slate-200 shadow-sm overflow-hidden flex flex-col h-[700px]">
        <div className="p-6 border-b border-slate-100 bg-slate-900 text-white">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-indigo-500 rounded-lg">
              <UserIcon className="w-5 h-5" />
            </div>
            <h2 className="text-lg font-black uppercase tracking-tight">Seleccionar Personal</h2>
          </div>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <input 
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Buscar por nombre o RUT..." 
              className="w-full bg-slate-800 border-none pl-10 pr-4 py-2.5 rounded-xl text-xs outline-none focus:ring-2 focus:ring-indigo-500 text-white placeholder:text-slate-500" 
            />
          </div>
        </div>
        
        <div className="flex-1 overflow-y-auto custom-scrollbar p-4 space-y-2">
          {filtered.map(u => (
            <button 
              key={u.id}
              onClick={() => setSelectedUserId(u.id)}
              className={`w-full flex items-center gap-3 p-4 rounded-[1.5rem] transition-all text-left group ${selectedUserId === u.id ? 'bg-indigo-600 text-white shadow-xl shadow-indigo-100' : 'hover:bg-slate-50 text-slate-600'}`}
            >
              <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${u.firstName}`} className={`w-10 h-10 rounded-full ${selectedUserId === u.id ? 'bg-white/20' : 'bg-slate-100'}`} />
              <div className="flex-1">
                <p className="font-bold text-sm leading-tight">{u.firstName} {u.lastName}</p>
                <p className={`text-[10px] font-black uppercase ${selectedUserId === u.id ? 'text-indigo-200' : 'text-slate-400'}`}>{u.dni}</p>
              </div>
              <ChevronRight className={`w-4 h-4 transition-transform ${selectedUserId === u.id ? 'translate-x-1' : 'opacity-0 group-hover:opacity-100'}`} />
            </button>
          ))}
        </div>
      </div>

      {/* Formulario de Registro Manual */}
      <div className="lg:col-span-2 bg-white rounded-[2.5rem] border border-slate-200 shadow-sm overflow-hidden flex flex-col">
        <div className="p-8 border-b border-slate-100 bg-slate-50 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-indigo-600 text-white rounded-2xl shadow-lg">
              <Shield className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-black text-slate-900 uppercase tracking-tight">Registro de Asistencia Manual</h2>
              <p className="text-sm text-slate-500 font-medium">Bypass de GPS y Biometría • Perfil: {adminUser.role}</p>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-10 space-y-8 flex-1">
          {!selectedUserId ? (
            <div className="h-full flex flex-col items-center justify-center space-y-4 opacity-30 py-20">
               <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center">
                 <UserIcon className="w-10 h-10 text-slate-400" />
               </div>
               <p className="font-black uppercase tracking-widest text-slate-900">Selecciona un colaborador a la izquierda</p>
            </div>
          ) : (
            <div className="animate-in slide-in-from-bottom-4 duration-500 space-y-8">
               <div className="p-6 bg-indigo-50 border border-indigo-100 rounded-[2rem] flex items-center gap-4">
                  <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${selectedUser?.firstName}`} className="w-12 h-12 rounded-full bg-white shadow-sm" />
                  <div>
                    <p className="text-[10px] font-black text-indigo-400 uppercase tracking-widest">Colaborador Seleccionado</p>
                    <p className="text-lg font-black text-indigo-900 uppercase">{selectedUser?.firstName} {selectedUser?.lastName}</p>
                  </div>
               </div>

               <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Fecha de Jornada</label>
                    <div className="relative">
                      <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300" />
                      <input 
                        type="date" 
                        required 
                        value={formDate}
                        onChange={e => setFormDate(e.target.value)}
                        className="w-full pl-11 pr-4 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all font-bold text-slate-700" 
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Tipo de Registro</label>
                    <div className="flex gap-2">
                      <button 
                        type="button" 
                        onClick={() => setIsExtra(false)}
                        className={`flex-1 py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all ${!isExtra ? 'bg-slate-900 text-white shadow-xl' : 'bg-slate-50 text-slate-400 border border-slate-200'}`}
                      >
                        Jornada Base
                      </button>
                      <button 
                        type="button" 
                        onClick={() => setIsExtra(true)}
                        className={`flex-1 py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all ${isExtra ? 'bg-amber-500 text-white shadow-xl' : 'bg-slate-50 text-slate-400 border border-slate-200'}`}
                      >
                        Turno Extra
                      </button>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Hora de Entrada</label>
                    <div className="relative">
                      <Clock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300" />
                      <input 
                        type="time" 
                        required 
                        value={formInTime}
                        onChange={e => setFormInTime(e.target.value)}
                        className="w-full pl-11 pr-4 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all font-bold text-slate-700" 
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Hora de Salida (Opcional)</label>
                    <div className="relative">
                      <Clock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300" />
                      <input 
                        type="time" 
                        value={formOutTime}
                        onChange={e => setFormOutTime(e.target.value)}
                        placeholder="Pendiente..."
                        className="w-full pl-11 pr-4 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all font-bold text-slate-700" 
                      />
                    </div>
                  </div>
               </div>

               <div className="p-6 bg-amber-50 border border-amber-100 rounded-[2rem] flex items-start gap-4">
                  <AlertCircle className="w-6 h-6 text-amber-500 shrink-0" />
                  <p className="text-xs text-amber-800 font-medium leading-relaxed">
                    <b>Nota de Seguridad:</b> Al registrar asistencia de forma manual, el registro quedará marcado permanentemente como realizado por <b>{adminUser.firstName} {adminUser.lastName}</b> en el historial de auditoría del sistema.
                  </p>
               </div>

               <div className="pt-4">
                  <button 
                    type="submit" 
                    disabled={loading}
                    className="w-full bg-indigo-600 text-white py-5 rounded-2xl font-black uppercase text-xs tracking-[0.2em] shadow-xl shadow-indigo-100 hover:bg-indigo-700 transition-all flex items-center justify-center gap-3"
                  >
                    {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <><Check className="w-5 h-5" /> Confirmar Registro Administrativo</>}
                  </button>
               </div>
            </div>
          )}
        </form>
      </div>
    </div>
  );
};

export default AdminAttendance;
