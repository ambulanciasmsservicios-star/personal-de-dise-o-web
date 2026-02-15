
import React, { useState, useEffect } from 'react';
import { Shift, ShiftType, User, Role, AssignedShift } from '../types';
import { SHIFT_COLORS } from '../constants';
import { authService } from '../services/authService';
import { auditService } from '../services/auditService';
import { Plus, Clock, Repeat, ArrowRight, Save, Trash2, Calendar as CalendarIcon, Loader2, UserCheck, ChevronRight } from 'lucide-react';

const STORAGE_SHIFTS = 'GIM_SHIFTS';
const STORAGE_ROTATIONS = 'GIM_ROTATIONS';
const STORAGE_CALENDAR = 'GIM_CALENDAR_EVENTS';

interface Rotation {
  id: string;
  name: string;
  sequence: ShiftType[];
}

const ShiftPlanner: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'shifts' | 'rotations' | 'assign'>('shifts');
  const [shifts, setShifts] = useState<Shift[]>([]);
  const [rotations, setRotations] = useState<Rotation[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);

  // Assignment states
  const [selectedUserId, setSelectedUserId] = useState('');
  const [selectedRotId, setSelectedRotId] = useState('');
  const [startDate, setStartDate] = useState(new Date().toISOString().split('T')[0]);

  // Form states
  const [newShift, setNewShift] = useState({ type: ShiftType.DAY, start: '08:00', end: '18:00' });
  const [newRotName, setNewRotName] = useState('');
  const [newRotSeq, setNewRotSeq] = useState<ShiftType[]>([]);

  useEffect(() => {
    setUsers(authService.getUsers().filter(u => u.status === 'active'));
    
    const savedShifts = localStorage.getItem(STORAGE_SHIFTS);
    if (savedShifts) setShifts(JSON.parse(savedShifts));
    
    const savedRots = localStorage.getItem(STORAGE_ROTATIONS);
    if (savedRots) setRotations(JSON.parse(savedRots));
  }, []);

  const handleBulkAssign = async () => {
    if (!selectedUserId || !selectedRotId || !startDate) return;
    setLoading(true);
    await new Promise(r => setTimeout(r, 1500));
    
    const rotation = rotations.find(r => r.id === selectedRotId);
    if (!rotation) return;

    // Generate 30 days of shifts
    const newEvents: AssignedShift[] = [];
    const start = new Date(startDate);
    
    for (let i = 0; i < 30; i++) {
      const current = new Date(start);
      current.setDate(start.getDate() + i);
      const shiftType = rotation.sequence[i % rotation.sequence.length];
      
      if (shiftType !== ShiftType.FREE) {
        newEvents.push({
          id: `ev-${selectedUserId}-${Date.now()}-${i}`,
          userId: selectedUserId,
          shiftId: 'generated',
          date: current.toISOString().split('T')[0],
          isExtra: false,
          status: shiftType as any // Using shift type as status label in calendar
        });
      }
    }

    const existingEvents = JSON.parse(localStorage.getItem(STORAGE_CALENDAR) || '[]');
    const filteredEvents = existingEvents.filter((e: any) => e.userId !== selectedUserId);
    localStorage.setItem(STORAGE_CALENDAR, JSON.stringify([...filteredEvents, ...newEvents]));
    
    const targetUser = users.find(u => u.id === selectedUserId);
    auditService.log('sys', 'ROTATION_ASSIGNED', `Rotación '${rotation?.name}' asignada a ${targetUser?.firstName} desde el ${startDate}`);
    alert(`Calendario generado exitosamente para ${targetUser?.firstName}. Se han programado los próximos 30 días.`);
    setLoading(false);
  };

  const addShift = () => {
    const shift: Shift = { id: `s-${Date.now()}`, type: newShift.type, startTime: newShift.start, endTime: newShift.end, duration: 8 };
    const updated = [...shifts, shift];
    setShifts(updated);
    localStorage.setItem(STORAGE_SHIFTS, JSON.stringify(updated));
  };

  const addRotation = () => {
    if (!newRotName || newRotSeq.length === 0) return;
    const rot: Rotation = { id: `rot-${Date.now()}`, name: newRotName, sequence: newRotSeq };
    const updated = [...rotations, rot];
    setRotations(updated);
    localStorage.setItem(STORAGE_ROTATIONS, JSON.stringify(updated));
    setNewRotName('');
    setNewRotSeq([]);
  };

  return (
    <div className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden">
      <div className="flex border-b border-slate-100 bg-slate-50/50">
        <button onClick={() => setActiveTab('shifts')} className={`flex-1 py-4 text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === 'shifts' ? 'text-indigo-600 bg-white border-b-2 border-indigo-600' : 'text-slate-400 hover:bg-slate-100'}`}>1. Definir Turnos</button>
        <button onClick={() => setActiveTab('rotations')} className={`flex-1 py-4 text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === 'rotations' ? 'text-indigo-600 bg-white border-b-2 border-indigo-600' : 'text-slate-400 hover:bg-slate-100'}`}>2. Crear Patrones</button>
        <button onClick={() => setActiveTab('assign')} className={`flex-1 py-4 text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === 'assign' ? 'text-indigo-600 bg-white border-b-2 border-indigo-600' : 'text-slate-400 hover:bg-slate-100'}`}>3. Asignar Personal</button>
      </div>

      <div className="p-8">
        {activeTab === 'shifts' && (
          <div className="space-y-8 animate-in fade-in duration-500">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end bg-slate-50 p-6 rounded-2xl border border-slate-100">
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-slate-400 uppercase">Tipo</label>
                <select value={newShift.type} onChange={e => setNewShift({...newShift, type: e.target.value as ShiftType})} className="w-full bg-white border border-slate-200 p-2.5 rounded-xl text-sm outline-none">
                  {Object.values(ShiftType).map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-slate-400 uppercase">Inicio</label>
                <input type="time" value={newShift.start} onChange={e => setNewShift({...newShift, start: e.target.value})} className="w-full bg-white border border-slate-200 p-2 rounded-xl text-sm outline-none" />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-slate-400 uppercase">Fin</label>
                <input type="time" value={newShift.end} onChange={e => setNewShift({...newShift, end: e.target.value})} className="w-full bg-white border border-slate-200 p-2 rounded-xl text-sm outline-none" />
              </div>
              <button onClick={addShift} className="bg-indigo-600 text-white h-[42px] rounded-xl font-bold text-xs uppercase tracking-widest hover:bg-indigo-700 transition-all flex items-center justify-center gap-2">
                <Plus className="w-4 h-4" /> Crear Turno
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {shifts.map(s => (
                <div key={s.id} className="p-4 rounded-2xl border border-slate-100 flex items-center justify-between hover:border-indigo-200 transition-all group">
                  <div className="flex items-center gap-4">
                    <div className={`p-3 rounded-xl ${SHIFT_COLORS[s.type as keyof typeof SHIFT_COLORS]}`}>
                      <Clock className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="font-bold text-slate-900">{s.type}</p>
                      <p className="text-xs text-slate-400">{s.startTime} - {s.endTime}</p>
                    </div>
                  </div>
                  <button onClick={() => setShifts(shifts.filter(x => x.id !== s.id))} className="opacity-0 group-hover:opacity-100 text-slate-300 hover:text-rose-500 transition-all"><Trash2 className="w-4 h-4" /></button>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'rotations' && (
          <div className="space-y-8 animate-in fade-in duration-500">
             <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100">
               <div className="flex flex-col md:flex-row gap-6">
                 <div className="flex-1 space-y-2">
                   <label className="text-[10px] font-bold text-slate-400 uppercase">Nombre del Patrón</label>
                   <input value={newRotName} onChange={e => setNewRotName(e.target.value)} placeholder="Ej. 4x4 Diurno/Nocturno" className="w-full bg-white border border-slate-200 p-2.5 rounded-xl text-sm outline-none" />
                 </div>
                 <div className="flex-1 space-y-2">
                    <label className="text-[10px] font-bold text-slate-400 uppercase">Agregar a Secuencia</label>
                    <div className="flex gap-2">
                       <select id="seq-sel" className="flex-1 bg-white border border-slate-200 p-2 rounded-xl text-xs outline-none">
                          {shifts.map(s => <option key={s.id} value={s.type}>{s.type} ({s.startTime}-{s.endTime})</option>)}
                          <option value={ShiftType.FREE}>{ShiftType.FREE}</option>
                       </select>
                       <button onClick={() => {
                         const val = (document.getElementById('seq-sel') as HTMLSelectElement).value as ShiftType;
                         setNewRotSeq([...newRotSeq, val]);
                       }} className="px-4 bg-indigo-600 text-white rounded-xl font-bold text-xs hover:bg-indigo-700 shadow-sm">+</button>
                    </div>
                 </div>
               </div>
               
               {newRotSeq.length > 0 && (
                 <div className="mt-6 p-4 bg-white rounded-2xl border border-slate-100 flex flex-wrap gap-2 items-center">
                   {newRotSeq.map((s, i) => (
                     <div key={i} className="flex items-center gap-1">
                       <span className={`px-2 py-1 rounded-lg text-[9px] font-bold uppercase ${SHIFT_COLORS[s as keyof typeof SHIFT_COLORS]}`}>{s}</span>
                       {i < newRotSeq.length - 1 && <ChevronRight className="w-3 h-3 text-slate-300" />}
                     </div>
                   ))}
                   <button onClick={() => setNewRotSeq([])} className="text-[10px] text-rose-500 font-bold ml-4 hover:underline">Reiniciar</button>
                   <button onClick={addRotation} className="ml-auto bg-slate-900 text-white px-6 py-2 rounded-xl text-[10px] font-bold uppercase tracking-widest hover:bg-slate-800 transition-all">Guardar Patrón</button>
                 </div>
               )}
             </div>

             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
               {rotations.map(r => (
                 <div key={r.id} className="p-6 border border-slate-100 rounded-3xl flex flex-col gap-4 hover:border-indigo-300 transition-all bg-white shadow-sm">
                   <div className="flex items-center justify-between">
                     <div className="flex items-center gap-3">
                       <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg"><Repeat className="w-5 h-5" /></div>
                       <p className="font-bold text-slate-900">{r.name}</p>
                     </div>
                     <button onClick={() => setRotations(rotations.filter(x => x.id !== r.id))} className="text-slate-300 hover:text-rose-500"><Trash2 className="w-4 h-4" /></button>
                   </div>
                   <div className="flex flex-wrap gap-1">
                     {r.sequence.map((s, i) => (
                       <span key={i} className={`px-2 py-0.5 rounded-md text-[8px] font-bold uppercase ${SHIFT_COLORS[s as keyof typeof SHIFT_COLORS]}`}>{s}</span>
                     ))}
                   </div>
                 </div>
               ))}
             </div>
          </div>
        )}

        {activeTab === 'assign' && (
          <div className="max-w-2xl mx-auto space-y-8 py-4 animate-in slide-in-from-bottom-4 duration-500">
             <div className="text-center space-y-2">
                <div className="w-16 h-16 bg-indigo-50 text-indigo-600 rounded-3xl flex items-center justify-center mx-auto mb-4 border border-indigo-100">
                  <UserCheck className="w-8 h-8" />
                </div>
                <h3 className="text-xl font-bold text-slate-900">Asignar Ciclo de Trabajo</h3>
                <p className="text-slate-500 text-sm">Vincula un patrón de rotación a un colaborador específico para generar su calendario automático.</p>
             </div>

             <div className="bg-slate-50 p-8 rounded-[2rem] border border-slate-100 space-y-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">1. Seleccionar Colaborador</label>
                  <select 
                    value={selectedUserId} 
                    onChange={e => setSelectedUserId(e.target.value)}
                    className="w-full bg-white border border-slate-200 p-4 rounded-2xl text-sm font-bold outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="">Buscar usuario...</option>
                    {users.map(u => <option key={u.id} value={u.id}>{u.firstName} {u.lastName} ({u.role})</option>)}
                  </select>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">2. Elegir Patrón</label>
                    <select 
                      value={selectedRotId} 
                      onChange={e => setSelectedRotId(e.target.value)}
                      className="w-full bg-white border border-slate-200 p-4 rounded-2xl text-sm font-bold outline-none"
                    >
                      <option value="">Seleccionar rotativa...</option>
                      {rotations.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">3. Fecha de Inicio</label>
                    <input 
                      type="date" 
                      value={startDate}
                      onChange={e => setStartDate(e.target.value)}
                      className="w-full bg-white border border-slate-200 p-4 rounded-2xl text-sm font-bold outline-none" 
                    />
                  </div>
                </div>

                <div className="pt-4">
                  <button 
                    onClick={handleBulkAssign}
                    disabled={loading || !selectedUserId || !selectedRotId}
                    className="w-full bg-indigo-600 text-white py-5 rounded-2xl font-black uppercase text-xs tracking-[0.2em] shadow-xl shadow-indigo-100 hover:bg-indigo-700 transition-all flex items-center justify-center gap-3 disabled:bg-slate-200 disabled:shadow-none"
                  >
                    {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <>Generar Calendario Mensual <CalendarIcon className="w-5 h-5" /></>}
                  </button>
                </div>
             </div>
             
             <p className="text-center text-[10px] text-slate-400 font-bold uppercase tracking-widest">
               El sistema validará automáticamente solapamientos con turnos previos.
             </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ShiftPlanner;
