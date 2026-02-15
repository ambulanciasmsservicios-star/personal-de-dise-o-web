
import React, { useState, useEffect } from 'react';
import { User, Role, ShiftType, AssignedShift } from '../types';
import { SHIFT_COLORS } from '../constants';
import { authService } from '../services/authService';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, User as UserIcon, Star, Info } from 'lucide-react';

interface ShiftCalendarProps {
  currentUser: User;
}

const STORAGE_CALENDAR = 'GIM_CALENDAR_EVENTS';

const ShiftCalendar: React.FC<ShiftCalendarProps> = ({ currentUser }) => {
  const [selectedUserId, setSelectedUserId] = useState(currentUser.id);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [users, setUsers] = useState<User[]>([]);
  const [events, setEvents] = useState<AssignedShift[]>([]);

  const isAdmin = currentUser.role === Role.ADMIN || currentUser.role === Role.SUPERVISOR;

  useEffect(() => {
    if (isAdmin) {
      setUsers(authService.getUsers().filter(u => u.status === 'active'));
    }
    const savedEvents = localStorage.getItem(STORAGE_CALENDAR);
    if (savedEvents) {
      setEvents(JSON.parse(savedEvents));
    } else {
      // Mock some initial events if empty
      const mockEvents: AssignedShift[] = [
        { id: 'e1', userId: currentUser.id, shiftId: 's1', date: new Date().toISOString().split('T')[0], isExtra: false, status: 'approved' }
      ];
      setEvents(mockEvents);
      localStorage.setItem(STORAGE_CALENDAR, JSON.stringify(mockEvents));
    }
  }, [isAdmin, currentUser.id]);

  const daysInMonth = (year: number, month: number) => new Date(year, month + 1, 0).getDate();
  const firstDayOfMonth = (year: number, month: number) => new Date(year, month, 1).getDay();

  const prevMonth = () => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  const nextMonth = () => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));

  const monthName = currentDate.toLocaleString('es-ES', { month: 'long', year: 'numeric' });
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const days = [];
  const totalDays = daysInMonth(year, month);
  const offset = firstDayOfMonth(year, month);

  // Filter events for the selected user
  const userEvents = events.filter(e => e.userId === selectedUserId);

  for (let i = 0; i < offset; i++) {
    days.push(<div key={`empty-${i}`} className="h-32 bg-slate-50/30 border border-slate-100"></div>);
  }

  for (let d = 1; d <= totalDays; d++) {
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    const dayEvents = userEvents.filter(e => e.date === dateStr);
    const isToday = new Date().toISOString().split('T')[0] === dateStr;

    days.push(
      <div key={d} className={`h-32 border border-slate-100 p-2 transition-all hover:bg-slate-50 relative group ${isToday ? 'bg-indigo-50/30' : 'bg-white'}`}>
        <span className={`text-xs font-black ${isToday ? 'text-indigo-600 bg-white w-6 h-6 flex items-center justify-center rounded-full shadow-sm' : 'text-slate-400'}`}>
          {d}
        </span>
        
        <div className="mt-2 space-y-1">
          {dayEvents.map(ev => (
            <div 
              key={ev.id} 
              className={`px-2 py-1 rounded-lg text-[9px] font-bold uppercase truncate border ${ev.isExtra ? 'border-amber-300 ring-2 ring-amber-100' : 'border-transparent'} ${SHIFT_COLORS[ev.status as keyof typeof SHIFT_COLORS] || 'bg-slate-100 text-slate-600'}`}
              title={ev.isExtra ? 'Turno Extraordinario' : 'Turno Programado'}
            >
              <div className="flex items-center gap-1">
                {ev.isExtra && <Star className="w-2.5 h-2.5 fill-amber-500 text-amber-500" />}
                {ev.status}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-700">
      <div className="bg-white p-6 rounded-[2.5rem] border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-indigo-600 text-white rounded-2xl shadow-xl shadow-indigo-100">
            <CalendarIcon className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-black text-slate-900 uppercase tracking-tight">Calendario de Turnos</h2>
            <p className="text-sm text-slate-500 font-medium">Visualización mensual de jornadas y rotativas.</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {isAdmin && (
            <div className="relative">
              <UserIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <select 
                value={selectedUserId}
                onChange={(e) => setSelectedUserId(e.target.value)}
                className="pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-bold outline-none focus:ring-2 focus:ring-indigo-500 transition-all min-w-[200px]"
              >
                {users.map(u => (
                  <option key={u.id} value={u.id}>{u.firstName} {u.lastName}</option>
                ))}
              </select>
            </div>
          )}
          
          <div className="flex items-center bg-slate-100 p-1 rounded-2xl">
            <button onClick={prevMonth} className="p-2 hover:bg-white rounded-xl transition-all text-slate-600"><ChevronLeft className="w-5 h-5" /></button>
            <span className="px-4 text-xs font-black uppercase tracking-widest text-slate-900 min-w-[150px] text-center">{monthName}</span>
            <button onClick={nextMonth} className="p-2 hover:bg-white rounded-xl transition-all text-slate-600"><ChevronRight className="w-5 h-5" /></button>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-[2.5rem] border border-slate-200 shadow-sm overflow-hidden">
        <div className="grid grid-cols-7 border-b border-slate-100 bg-slate-50/50">
          {['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'].map(day => (
            <div key={day} className="py-4 text-center text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 border-r border-slate-100 last:border-r-0">
              {day}
            </div>
          ))}
        </div>
        <div className="grid grid-cols-7">
          {days}
        </div>
      </div>

      <div className="flex flex-wrap gap-4 items-center justify-center p-6 bg-indigo-50/30 rounded-[2rem] border border-indigo-100">
         <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-blue-500"></div>
            <span className="text-[10px] font-bold text-slate-600 uppercase">Turno Día</span>
         </div>
         <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-indigo-600"></div>
            <span className="text-[10px] font-bold text-slate-600 uppercase">Turno Noche</span>
         </div>
         <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-emerald-500"></div>
            <span className="text-[10px] font-bold text-slate-600 uppercase">Turno Corto</span>
         </div>
         <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-amber-500"></div>
            <span className="text-[10px] font-bold text-slate-600 uppercase">Turno Largo</span>
         </div>
         <div className="flex items-center gap-2 border-l border-indigo-200 pl-4 ml-2">
            <Star className="w-3 h-3 text-amber-500 fill-amber-500" />
            <span className="text-[10px] font-bold text-amber-600 uppercase">Turno Extra</span>
         </div>
         <div className="flex items-center gap-2 ml-auto">
            <Info className="w-4 h-4 text-indigo-400" />
            <span className="text-[9px] font-medium text-indigo-400 italic">Los turnos se generan automáticamente según la rotativa asignada.</span>
         </div>
      </div>
    </div>
  );
};

export default ShiftCalendar;
