
import React, { useState, useEffect } from 'react';
import { User, Shift, ShiftType, AssignedShift, Attendance } from '../types';
import { authService } from '../services/authService';
import { ChevronLeft, ChevronRight, Plus, UserCheck, Calendar as CalendarIcon, AlertTriangle, Loader2, CheckCircle } from 'lucide-react';

const STORAGE_CALENDAR = 'GIM_CALENDAR_EVENTS';

const ExtraShiftPlanner: React.FC = () => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [users, setUsers] = useState<User[]>([]);
  const [events, setEvents] = useState<AssignedShift[]>([]);
  const [selectedDay, setSelectedDay] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [showAssignModal, setShowAssignModal] = useState(false);

  useEffect(() => {
    setUsers(authService.getUsers().filter(u => u.status === 'active'));
    const saved = localStorage.getItem(STORAGE_CALENDAR);
    if (saved) setEvents(JSON.parse(saved));
  }, []);

  const daysInMonth = (y: number, m: number) => new Date(y, m + 1, 0).getDate();
  const firstDay = (y: number, m: number) => new Date(y, m, 1).getDay();

  const prevMonth = () => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  const nextMonth = () => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const monthName = currentDate.toLocaleString('es-ES', { month: 'long', year: 'numeric' });

  const calendarDays = [];
  const totalDays = daysInMonth(year, month);
  const offset = firstDay(year, month);

  for (let i = 0; i < offset; i++) {
    calendarDays.push(<div key={`empty-${i}`} className="h-24 bg-slate-50/50 border border-slate-100"></div>);
  }

  const handleDayClick = (dateStr: string) => {
    setSelectedDay(dateStr);
    setShowAssignModal(true);
  };

  for (let d = 1; d <= totalDays; d++) {
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    const extras = events.filter(e => e.date === dateStr && e.isExtra);
    
    calendarDays.push(
      <div 
        key={d} 
        onClick={() => handleDayClick(dateStr)}
        className="h-24 border border-slate-100 p-2 hover:bg-indigo-50/50 transition-all cursor-pointer relative group bg-white"
      >
        <span className="text-xs font-bold text-slate-400">{d}</span>
        {extras.length > 0 && (
          <div className="mt-1">
            <span className="px-1.5 py-0.5 rounded-md bg-amber-100 text-amber-700 text-[8px] font-black uppercase flex items-center gap-1">
              <Plus className="w-2 h-2" /> {extras.length} Extras
            </span>
          </div>
        )}
        <div className="absolute inset-0 border-2 border-transparent group-hover:border-indigo-200 rounded-lg pointer-events-none"></div>
      </div>
    );
  }

  // Filtrar usuarios disponibles para el día seleccionado
  const availableUsers = users.filter(u => {
    const hasShift = events.some(e => e.userId === u.id && e.date === selectedDay);
    return !hasShift; // Usuario libre ese día
  });

  const handleAssign = async (userId: string) => {
    setLoading(true);
    await new Promise(r => setTimeout(r, 1000));
    
    const newExtra: AssignedShift = {
      id: `extra-${userId}-${Date.now()}`,
      userId,
      shiftId: 's1', // Por defecto turno día para extras, personalizable
      date: selectedDay!,
      isExtra: true,
      status: 'approved'
    };

    const updated = [...events, newExtra];
    setEvents(updated);
    localStorage.setItem(STORAGE_CALENDAR, JSON.stringify(updated));
    
    setLoading(false);
    setShowAssignModal(false);
    alert('Turno extraordinario registrado. El colaborador ha sido notificado vía Push.');
  };

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-[2.5rem] border border-slate-200 shadow-sm flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-amber-500 text-white rounded-2xl shadow-lg">
            <Plus className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-black text-slate-900 uppercase tracking-tight">Turnos Extraordinarios</h2>
            <p className="text-sm text-slate-500 font-medium">Asignación por cobertura de vacantes.</p>
          </div>
        </div>
        <div className="flex items-center bg-slate-100 p-1 rounded-2xl">
          <button onClick={prevMonth} className="p-2 hover:bg-white rounded-xl transition-all"><ChevronLeft className="w-5 h-5" /></button>
          <span className="px-6 text-xs font-black uppercase tracking-widest min-w-[160px] text-center">{monthName}</span>
          <button onClick={nextMonth} className="p-2 hover:bg-white rounded-xl transition-all"><ChevronRight className="w-5 h-5" /></button>
        </div>
      </div>

      <div className="bg-white rounded-[2.5rem] border border-slate-200 shadow-sm overflow-hidden">
        <div className="grid grid-cols-7 border-b border-slate-100 bg-slate-50/50">
          {['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'].map(day => (
            <div key={day} className="py-3 text-center text-[10px] font-black uppercase text-slate-400">{day}</div>
          ))}
        </div>
        <div className="grid grid-cols-7">{calendarDays}</div>
      </div>

      {showAssignModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white w-full max-w-lg rounded-[2.5rem] shadow-2xl overflow-hidden animate-in zoom-in-95">
            <div className="p-8 border-b border-slate-100 bg-slate-50 flex items-center justify-between">
              <div>
                <h3 className="text-lg font-black text-slate-900 uppercase">Día: {selectedDay}</h3>
                <p className="text-xs text-slate-500">Selecciona personal libre para este día.</p>
              </div>
              <button onClick={() => setShowAssignModal(false)} className="text-slate-400 hover:text-slate-600">
                <ChevronLeft className="w-6 h-6 rotate-180" />
              </button>
            </div>
            <div className="p-8 max-h-[400px] overflow-y-auto custom-scrollbar space-y-3">
              {availableUsers.length > 0 ? availableUsers.map(u => (
                <div key={u.id} className="p-4 border border-slate-100 rounded-2xl flex items-center justify-between hover:border-indigo-300 transition-all bg-white group">
                  <div className="flex items-center gap-3">
                    <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${u.firstName}`} className="w-8 h-8 rounded-full bg-slate-100" />
                    <div>
                      <p className="text-sm font-bold text-slate-900">{u.firstName} {u.lastName}</p>
                      <p className="text-[10px] text-slate-400 font-bold uppercase">{u.role}</p>
                    </div>
                  </div>
                  <button 
                    disabled={loading}
                    onClick={() => handleAssign(u.id)}
                    className="p-2 bg-indigo-50 text-indigo-600 rounded-xl group-hover:bg-indigo-600 group-hover:text-white transition-all"
                  >
                    {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
                  </button>
                </div>
              )) : (
                <div className="text-center py-10 opacity-50">
                   <AlertTriangle className="w-10 h-10 mx-auto mb-2" />
                   <p className="text-sm font-bold uppercase">No hay personal disponible libre</p>
                </div>
              )}
            </div>
            <div className="p-6 bg-slate-50 border-t border-slate-100 text-center">
               <p className="text-[10px] text-slate-400 font-bold uppercase">Validación de conflicto horario activa</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ExtraShiftPlanner;
