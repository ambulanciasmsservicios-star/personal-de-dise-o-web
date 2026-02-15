
import React, { useState, useEffect } from 'react';
import { User, Shift, AssignedShift } from '../types';
import { authService } from '../services/authService';
import { SHIFT_COLORS } from '../constants';
import { 
  ChevronLeft, 
  ChevronRight, 
  Plus, 
  Calendar as CalendarIcon, 
  AlertTriangle, 
  Loader2, 
  Trash2, 
  Edit3, 
  UserCheck, 
  Clock,
  X,
  CheckCircle2,
  Moon,
  Sun
} from 'lucide-react';

const STORAGE_CALENDAR = 'GIM_CALENDAR_EVENTS';
const STORAGE_SHIFTS = 'GIM_SHIFTS';

const ExtraShiftPlanner: React.FC = () => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [users, setUsers] = useState<User[]>([]);
  const [events, setEvents] = useState<AssignedShift[]>([]);
  const [availableShifts, setAvailableShifts] = useState<Shift[]>([]);
  const [selectedDay, setSelectedDay] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [showManageModal, setShowManageModal] = useState(false);
  
  // Form states for assignment
  const [selectedUserId, setSelectedUserId] = useState('');
  const [selectedShiftId, setSelectedShiftId] = useState('');
  const [editingEventId, setEditingEventId] = useState<string | null>(null);

  useEffect(() => {
    setUsers(authService.getUsers().filter(u => u.status === 'active'));
    
    const savedEvents = localStorage.getItem(STORAGE_CALENDAR);
    if (savedEvents) setEvents(JSON.parse(savedEvents));

    const savedShifts = localStorage.getItem(STORAGE_SHIFTS);
    if (savedShifts) {
      const parsedShifts = JSON.parse(savedShifts);
      setAvailableShifts(parsedShifts);
      if (parsedShifts.length > 0) setSelectedShiftId(parsedShifts[0].id);
    }
  }, []);

  const daysInMonth = (y: number, m: number) => new Date(y, m + 1, 0).getDate();
  const firstDay = (y: number, m: number) => new Date(y, m, 1).getDay();

  const prevMonth = () => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  const nextMonth = () => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const monthName = currentDate.toLocaleString('es-ES', { month: 'long', year: 'numeric' });

  const handleDayClick = (dateStr: string) => {
    setSelectedDay(dateStr);
    setSelectedUserId('');
    setEditingEventId(null);
    setShowManageModal(true);
  };

  const handleDeleteShift = (eventId: string) => {
    if (!confirm('¿Está seguro de eliminar este turno extraordinario?')) return;
    const updated = events.filter(e => e.id !== eventId);
    setEvents(updated);
    localStorage.setItem(STORAGE_CALENDAR, JSON.stringify(updated));
  };

  const handleAssignOrUpdate = async () => {
    if (!selectedDay || !selectedShiftId || (!selectedUserId && !editingEventId)) return;
    
    setLoading(true);
    await new Promise(r => setTimeout(r, 800));

    let updatedEvents: AssignedShift[];

    if (editingEventId) {
      // Editar turno existente
      updatedEvents = events.map(e => 
        e.id === editingEventId ? { ...e, shiftId: selectedShiftId } : e
      );
      setEditingEventId(null);
    } else {
      // Asignar nuevo turno
      const newExtra: AssignedShift = {
        id: `extra-${selectedUserId}-${Date.now()}`,
        userId: selectedUserId,
        shiftId: selectedShiftId,
        date: selectedDay,
        isExtra: true,
        status: availableShifts.find(s => s.id === selectedShiftId)?.type as any || 'Día'
      };
      updatedEvents = [...events, newExtra];
    }

    setEvents(updatedEvents);
    localStorage.setItem(STORAGE_CALENDAR, JSON.stringify(updatedEvents));
    setLoading(false);
    setSelectedUserId('');
    alert(editingEventId ? 'Turno actualizado correctamente.' : 'Turno extraordinario asignado con éxito.');
  };

  const calendarDays = [];
  const totalDays = daysInMonth(year, month);
  const offset = firstDay(year, month);

  for (let i = 0; i < offset; i++) {
    calendarDays.push(<div key={`empty-${i}`} className="h-32 bg-slate-50/50 border border-slate-100"></div>);
  }

  for (let d = 1; d <= totalDays; d++) {
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    const dayEvents = events.filter(e => e.date === dateStr);
    const extras = dayEvents.filter(e => e.isExtra);
    const isToday = new Date().toISOString().split('T')[0] === dateStr;

    calendarDays.push(
      <div 
        key={d} 
        onClick={() => handleDayClick(dateStr)}
        className={`h-32 border border-slate-100 p-3 hover:bg-indigo-50/30 transition-all cursor-pointer relative group ${isToday ? 'bg-indigo-50/20' : 'bg-white'}`}
      >
        <div className="flex justify-between items-start">
          <span className={`text-xs font-black ${isToday ? 'text-indigo-600 bg-white w-6 h-6 flex items-center justify-center rounded-full shadow-sm' : 'text-slate-400'}`}>{d}</span>
          {extras.length > 0 && (
            <div className="flex flex-col gap-1 items-end">
              {extras.map(ex => {
                const sInfo = availableShifts.find(s => s.id === ex.shiftId);
                return (
                  <div key={ex.id} className="flex items-center gap-1 bg-amber-500/10 text-amber-600 px-1.5 py-0.5 rounded text-[8px] font-black uppercase">
                    {sInfo?.type === 'Noche' ? <Moon className="w-2 h-2" /> : <Sun className="w-2 h-2" />}
                    {sInfo?.type || 'Extra'}
                  </div>
                );
              })}
            </div>
          )}
        </div>
        
        <div className="mt-2 space-y-1">
          {dayEvents.length > 0 && dayEvents.slice(0, 2).map(e => {
            const user = users.find(u => u.id === e.userId);
            return (
              <div key={e.id} className="text-[9px] font-bold text-slate-500 truncate bg-slate-100/50 px-1 py-0.5 rounded">
                {user?.firstName} {user?.lastName}
              </div>
            );
          })}
          {dayEvents.length > 2 && <div className="text-[8px] font-black text-slate-400 uppercase">+{dayEvents.length - 2} más</div>}
        </div>
        <div className="absolute inset-0 border-2 border-transparent group-hover:border-indigo-300 rounded-2xl pointer-events-none transition-all"></div>
      </div>
    );
  }

  // Lógica de disponibilidad
  const assignedOnSelectedDay = events.filter(e => e.date === selectedDay);
  const availableUsers = users.filter(u => !assignedOnSelectedDay.some(e => e.userId === u.id));

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-[2.5rem] border border-slate-200 shadow-sm flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="p-4 bg-amber-500 text-white rounded-[1.5rem] shadow-lg shadow-amber-100">
            <Plus className="w-7 h-7" />
          </div>
          <div>
            <h2 className="text-2xl font-black text-slate-900 uppercase tracking-tight">Gestión de Turnos Extra</h2>
            <p className="text-sm text-slate-500 font-medium tracking-tight">Cubre vacantes y asigna refuerzos sin conflictos de horario.</p>
          </div>
        </div>
        <div className="flex items-center bg-slate-100 p-1 rounded-2xl">
          <button onClick={prevMonth} className="p-2 hover:bg-white rounded-xl transition-all text-slate-600"><ChevronLeft className="w-5 h-5" /></button>
          <span className="px-8 text-xs font-black uppercase tracking-widest min-w-[180px] text-center text-slate-900">{monthName}</span>
          <button onClick={nextMonth} className="p-2 hover:bg-white rounded-xl transition-all text-slate-600"><ChevronRight className="w-5 h-5" /></button>
        </div>
      </div>

      <div className="bg-white rounded-[2.5rem] border border-slate-200 shadow-sm overflow-hidden">
        <div className="grid grid-cols-7 border-b border-slate-100 bg-slate-50/50">
          {['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'].map(day => (
            <div key={day} className="py-4 text-center text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 border-r border-slate-100 last:border-r-0">{day}</div>
          ))}
        </div>
        <div className="grid grid-cols-7">{calendarDays}</div>
      </div>

      {showManageModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="bg-white w-full max-w-4xl rounded-[2.5rem] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300 flex flex-col md:flex-row max-h-[90vh]">
            
            {/* Panel de Gestión (Izquierdo) */}
            <div className="md:w-1/2 p-8 border-r border-slate-100 overflow-y-auto custom-scrollbar flex flex-col">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-black text-slate-900 uppercase tracking-tight">Turnos del {selectedDay}</h3>
                <button onClick={() => setShowManageModal(false)} className="p-2 hover:bg-slate-100 rounded-xl md:hidden">
                  <X className="w-6 h-6" />
                </button>
              </div>

              <div className="space-y-4 flex-1">
                <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest border-b border-slate-50 pb-2">Colaboradores Asignados</h4>
                {assignedOnSelectedDay.length > 0 ? assignedOnSelectedDay.map(ev => {
                  const user = users.find(u => u.id === ev.userId);
                  const shift = availableShifts.find(s => s.id === ev.shiftId);
                  return (
                    <div key={ev.id} className={`p-4 rounded-2xl border transition-all flex items-center justify-between ${ev.isExtra ? 'border-amber-200 bg-amber-50/30' : 'border-slate-100 bg-slate-50/50'}`}>
                      <div className="flex items-center gap-3">
                        <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${user?.firstName}`} className="w-10 h-10 rounded-full bg-white shadow-sm" />
                        <div>
                          <p className="text-sm font-bold text-slate-900">{user?.firstName} {user?.lastName}</p>
                          <div className="flex items-center gap-2">
                             <span className="text-[9px] font-black uppercase text-indigo-600">{shift?.type || 'Especial'}</span>
                             <span className="text-[9px] font-medium text-slate-400 italic">({shift?.startTime} - {shift?.endTime})</span>
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex gap-2">
                        {ev.isExtra && (
                          <>
                            <button 
                              onClick={() => {
                                setEditingEventId(ev.id);
                                setSelectedShiftId(ev.shiftId);
                                setSelectedUserId(ev.userId);
                              }}
                              className="p-2 text-indigo-600 hover:bg-indigo-100 rounded-xl transition-all"
                            >
                              <Edit3 className="w-4 h-4" />
                            </button>
                            <button 
                              onClick={() => handleDeleteShift(ev.id)}
                              className="p-2 text-rose-600 hover:bg-rose-100 rounded-xl transition-all"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </>
                        )}
                        {!ev.isExtra && (
                          <div className="px-3 py-1 bg-white border border-slate-100 rounded-xl text-[8px] font-black text-slate-400 uppercase tracking-widest">Base</div>
                        )}
                      </div>
                    </div>
                  );
                }) : (
                  <div className="text-center py-12 space-y-2 opacity-30">
                    <CalendarIcon className="w-10 h-10 mx-auto" />
                    <p className="text-xs font-black uppercase tracking-widest">Sin asignaciones registradas</p>
                  </div>
                )}
              </div>
            </div>

            {/* Panel de Asignación (Derecho) */}
            <div className="md:w-1/2 p-8 bg-slate-50 flex flex-col justify-between">
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <h3 className="text-xl font-black text-slate-900 uppercase tracking-tight">
                    {editingEventId ? 'Modificar Turno' : 'Nueva Asignación Extra'}
                  </h3>
                  <button onClick={() => setShowManageModal(false)} className="p-2 hover:bg-slate-200 rounded-xl hidden md:block text-slate-400 transition-all">
                    <X className="w-6 h-6" />
                  </button>
                </div>

                <div className="space-y-6 bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm">
                  {/* Selector de Usuario (Solo si no estamos editando) */}
                  {!editingEventId && (
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Colaborador Disponible</label>
                      <div className="relative">
                        <UserCheck className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300" />
                        <select 
                          value={selectedUserId}
                          onChange={e => setSelectedUserId(e.target.value)}
                          className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-bold outline-none focus:ring-2 focus:ring-indigo-500 appearance-none"
                        >
                          <option value="">Seleccionar personal libre...</option>
                          {availableUsers.map(u => (
                            <option key={u.id} value={u.id}>{u.firstName} {u.lastName} ({u.role})</option>
                          ))}
                        </select>
                      </div>
                    </div>
                  )}

                  {editingEventId && (
                    <div className="p-4 bg-indigo-50 rounded-2xl border border-indigo-100 mb-2">
                       <p className="text-[9px] font-black text-indigo-400 uppercase tracking-widest mb-1">Editando Turno para:</p>
                       <p className="text-sm font-bold text-indigo-700">{users.find(u => u.id === selectedUserId)?.firstName} {users.find(u => u.id === selectedUserId)?.lastName}</p>
                    </div>
                  )}

                  {/* Selector de Tipo de Turno */}
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Horario Extraordinario</label>
                    <div className="grid grid-cols-2 gap-2">
                      {availableShifts.map(sh => (
                        <button 
                          key={sh.id}
                          onClick={() => setSelectedShiftId(sh.id)}
                          className={`p-3 rounded-2xl border-2 transition-all flex flex-col items-center gap-1 ${selectedShiftId === sh.id ? 'border-indigo-600 bg-indigo-50 text-indigo-700' : 'border-slate-100 bg-slate-50 text-slate-400 hover:border-slate-200'}`}
                        >
                          {sh.type === 'Noche' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
                          <span className="text-[10px] font-black uppercase">{sh.type}</span>
                          <span className="text-[8px] font-bold opacity-60">{sh.startTime} - {sh.endTime}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="p-4 bg-amber-50 border border-amber-100 rounded-2xl flex items-start gap-3">
                  <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0" />
                  <p className="text-[9px] font-medium text-amber-700 leading-relaxed">
                    <b>Validación de Conflicto:</b> El sistema filtra automáticamente al personal con turnos ya asignados (Base o Extra) para evitar solapamientos ilegales de jornada.
                  </p>
                </div>
              </div>

              <div className="pt-6 flex gap-4">
                {editingEventId && (
                  <button 
                    onClick={() => { setEditingEventId(null); setSelectedUserId(''); }}
                    className="flex-1 py-4 bg-slate-200 text-slate-600 rounded-2xl font-black uppercase text-[10px] tracking-widest hover:bg-slate-300 transition-all"
                  >
                    Cancelar
                  </button>
                )}
                <button 
                  onClick={handleAssignOrUpdate}
                  disabled={loading || (!selectedUserId && !editingEventId)}
                  className="flex-[2] py-4 bg-indigo-600 text-white rounded-2xl font-black uppercase text-[10px] tracking-widest shadow-xl shadow-indigo-100 hover:bg-indigo-700 transition-all flex items-center justify-center gap-2"
                >
                  {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : editingEventId ? <><Edit3 className="w-4 h-4" /> Guardar Cambios</> : <><CheckCircle2 className="w-4 h-4" /> Confirmar Asignación</>}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ExtraShiftPlanner;
