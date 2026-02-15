
import React, { useState, useEffect } from 'react';
import { User, Attendance, AssignedShift, Shift } from '../types';
import { authService } from '../services/authService';
import { AlertTriangle, Clock, MapPin, User as UserIcon, CheckCircle, Search, Filter, MessageSquare } from 'lucide-react';

const DelayControl: React.FC = () => {
  const [attendances, setAttendances] = useState<Attendance[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [shifts, setShifts] = useState<Shift[]>([]);
  const [assignedEvents, setAssignedEvents] = useState<AssignedShift[]>([]);
  const [filter, setFilter] = useState<'all' | 'late' | 'outside'>('all');
  const [search, setSearch] = useState('');

  useEffect(() => {
    setUsers(authService.getUsers());
    setAttendances(JSON.parse(localStorage.getItem('GIM_ATTENDANCE_DB') || '[]'));
    setShifts(JSON.parse(localStorage.getItem('GIM_SHIFTS') || '[]'));
    setAssignedEvents(JSON.parse(localStorage.getItem('GIM_CALENDAR_EVENTS') || '[]'));
  }, []);

  const getShiftForAtt = (att: Attendance) => {
    const assigned = assignedEvents.find(e => e.userId === att.userId && e.date === att.date);
    if (!assigned) return null;
    return shifts.find(s => s.id === assigned.shiftId);
  };

  const filtered = attendances.filter(att => {
    const user = users.find(u => u.id === att.userId);
    const userName = `${user?.firstName} ${user?.lastName}`.toLowerCase();
    const matchesSearch = userName.includes(search.toLowerCase());
    
    if (filter === 'late') return matchesSearch && att.status === 'late';
    if (filter === 'outside') return matchesSearch && att.isOutsidePerimeter;
    return matchesSearch && (att.status === 'late' || att.isOutsidePerimeter);
  });

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-[2.5rem] border border-slate-200 shadow-sm flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-rose-600 text-white rounded-2xl shadow-lg">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-black text-slate-900 uppercase tracking-tight">Monitor de Excepciones</h2>
            <p className="text-sm text-slate-500 font-medium">Control estricto de puntualidad y geoperímetro.</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input 
              placeholder="Buscar personal..." 
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="pl-11 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-bold outline-none focus:ring-2 focus:ring-rose-500 w-full md:w-64"
            />
          </div>
          <div className="flex bg-slate-100 p-1 rounded-2xl">
            <button onClick={() => setFilter('all')} className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase transition-all ${filter === 'all' ? 'bg-white shadow-sm text-indigo-600' : 'text-slate-400'}`}>Todos</button>
            <button onClick={() => setFilter('late')} className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase transition-all ${filter === 'late' ? 'bg-white shadow-sm text-rose-600' : 'text-slate-400'}`}>Tarde</button>
            <button onClick={() => setFilter('outside')} className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase transition-all ${filter === 'outside' ? 'bg-white shadow-sm text-rose-600' : 'text-slate-400'}`}>Fuera Rango</button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map(att => {
          const user = users.find(u => u.id === att.userId);
          const shift = getShiftForAtt(att);
          return (
            <div key={att.id} className="bg-white rounded-[2rem] border-2 border-slate-100 overflow-hidden hover:border-rose-300 transition-all group p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                   <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${user?.firstName}`} className="w-10 h-10 rounded-full bg-slate-100" />
                   <div>
                     <p className="text-sm font-black text-slate-900">{user?.firstName} {user?.lastName}</p>
                     <p className="text-[10px] text-slate-400 font-bold uppercase">{user?.role}</p>
                   </div>
                </div>
                {att.status === 'late' && <span className="px-2 py-1 bg-rose-50 text-rose-600 rounded-lg text-[8px] font-black uppercase">Marcación Tardía</span>}
                {att.isOutsidePerimeter && <span className="px-2 py-1 bg-rose-50 text-rose-600 rounded-lg text-[8px] font-black uppercase ml-1">Fuera Rango</span>}
              </div>

              <div className="space-y-3 pt-2">
                 <div className="flex items-center justify-between bg-slate-50 p-3 rounded-xl">
                    <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Entrada Real</span>
                    <span className="text-xs font-bold text-slate-900">{new Date(att.clockIn).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                 </div>
                 {shift && (
                   <div className="flex items-center justify-between bg-indigo-50/50 p-3 rounded-xl">
                      <span className="text-[9px] font-black text-indigo-400 uppercase tracking-widest">Turno Esperado</span>
                      <span className="text-xs font-bold text-indigo-600">{shift.startTime}</span>
                   </div>
                 )}
                 <div className="flex items-center justify-between bg-rose-50/30 p-3 rounded-xl">
                    <span className="text-[9px] font-black text-rose-400 uppercase tracking-widest">Desviación</span>
                    <span className="text-xs font-bold text-rose-600">{att.isOutsidePerimeter ? 'GPS Inválido' : 'Retraso Crítico'}</span>
                 </div>
              </div>

              <div className="pt-4 flex gap-2">
                 <button className="flex-1 py-3 bg-slate-900 text-white rounded-xl text-[9px] font-black uppercase tracking-widest hover:bg-slate-800 transition-all flex items-center justify-center gap-2">
                    <MessageSquare className="w-4 h-4" /> Solicitar Justificación
                 </button>
                 <button className="p-3 bg-emerald-50 text-emerald-600 rounded-xl hover:bg-emerald-600 hover:text-white transition-all">
                    <CheckCircle className="w-5 h-5" />
                 </button>
              </div>
            </div>
          );
        })}
        {filtered.length === 0 && (
          <div className="col-span-full py-20 text-center space-y-4 opacity-30">
             <CheckCircle className="w-16 h-16 mx-auto text-emerald-500" />
             <p className="font-black uppercase tracking-widest">Sin inconsistencias detectadas</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default DelayControl;
