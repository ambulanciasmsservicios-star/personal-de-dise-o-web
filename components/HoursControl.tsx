
import React, { useState, useEffect } from 'react';
import { User, Attendance, AssignedShift, Shift } from '../types';
import { authService } from '../services/authService';
import { getWorkMetrics, WorkMetrics } from '../services/calculationEngine';
// Added missing Loader2 import from lucide-react
import { Clock, TrendingUp, AlertCircle, Calendar, User as UserIcon, CheckCircle, Search, BarChart, Loader2 } from 'lucide-react';

const HoursControl: React.FC = () => {
  const [selectedUserId, setSelectedUserId] = useState<string>('');
  const [users, setUsers] = useState<User[]>([]);
  const [metrics, setMetrics] = useState<WorkMetrics | null>(null);
  const [search, setSearch] = useState('');

  useEffect(() => {
    const loadedUsers = authService.getUsers().filter(u => u.status === 'active');
    setUsers(loadedUsers);
    if (loadedUsers.length > 0) setSelectedUserId(loadedUsers[0].id);
  }, []);

  useEffect(() => {
    if (!selectedUserId) return;
    const user = users.find(u => u.id === selectedUserId);
    if (!user) return;

    const attendances = JSON.parse(localStorage.getItem('GIM_ATTENDANCE_DB') || '[]');
    const events = JSON.parse(localStorage.getItem('GIM_CALENDAR_EVENTS') || '[]');
    const shifts = JSON.parse(localStorage.getItem('GIM_SHIFTS') || '[]');
    
    const m = getWorkMetrics(user, attendances, events, shifts, new Date().getMonth(), new Date().getFullYear());
    setMetrics(m);
  }, [selectedUserId, users]);

  const filteredUsers = users.filter(u => `${u.firstName} ${u.lastName}`.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-[2.5rem] border border-slate-200 shadow-sm flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-indigo-600 text-white rounded-2xl shadow-lg">
            <BarChart className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-black text-slate-900 uppercase tracking-tight">Monitor de Horas</h2>
            <p className="text-sm text-slate-500 font-medium">Análisis en tiempo real de desempeño y tiempos.</p>
          </div>
        </div>
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input 
            placeholder="Buscar colaborador..." 
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="pl-11 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-bold outline-none focus:ring-2 focus:ring-indigo-500 w-full md:w-64"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Sidebar Usuarios */}
        <div className="lg:col-span-1 bg-white rounded-[2.5rem] border border-slate-200 shadow-sm p-6 overflow-y-auto custom-scrollbar h-[600px]">
          <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">Lista de Personal</h3>
          <div className="space-y-2">
            {filteredUsers.map(u => (
              <button 
                key={u.id}
                onClick={() => setSelectedUserId(u.id)}
                className={`w-full flex items-center gap-3 p-3 rounded-2xl transition-all ${selectedUserId === u.id ? 'bg-indigo-600 text-white shadow-lg' : 'hover:bg-slate-50 text-slate-600'}`}
              >
                <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${u.firstName}`} className="w-8 h-8 rounded-full bg-slate-100" />
                <div className="text-left overflow-hidden">
                  <p className="text-xs font-bold truncate">{u.firstName} {u.lastName}</p>
                  <p className={`text-[8px] uppercase font-black ${selectedUserId === u.id ? 'text-indigo-200' : 'text-slate-400'}`}>{u.role}</p>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Dashboard Métricas */}
        <div className="lg:col-span-3 space-y-6">
          {metrics ? (
            <>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <MetricCard icon={<Clock className="text-indigo-600" />} label="Horas Normales" value={`${metrics.normalHours.toFixed(1)}h`} bgColor="bg-indigo-50" />
                <MetricCard icon={<TrendingUp className="text-emerald-600" />} label="Horas Extras" value={`${(metrics.extraHours + metrics.extraShiftsHours).toFixed(1)}h`} trend="Válidas" bgColor="bg-emerald-50" />
                <MetricCard icon={<AlertCircle className="text-rose-600" />} label="Retrasos Acumulados" value={`${metrics.delaysMinutes} min`} status="Atención" bgColor="bg-rose-50" />
              </div>

              <div className="bg-white p-8 rounded-[2.5rem] border border-slate-200 shadow-sm space-y-8">
                <div className="flex items-center justify-between">
                   <h3 className="text-lg font-black text-slate-900 uppercase">Detalle de Operación Mes Actual</h3>
                   <span className="px-4 py-1 bg-indigo-50 text-indigo-600 rounded-full text-[10px] font-black uppercase">Mayo 2024</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                   <div className="space-y-4">
                      <DetailRow label="Turnos Extraordinarios" value={`${metrics.extraShiftsHours.toFixed(1)} hrs`} />
                      <DetailRow label="Salidas Anticipadas" value={`${metrics.earlyOutsMinutes} min`} color="text-amber-600" />
                      <DetailRow label="Horas Pendientes de Visado" value={`${metrics.pendingApprovalHours} hrs`} />
                   </div>
                   <div className="flex flex-col items-center justify-center p-6 bg-slate-50 rounded-[2rem] border border-slate-100 border-dashed">
                      <div className="w-20 h-20 rounded-full border-4 border-indigo-600 flex items-center justify-center text-xl font-black text-indigo-600">
                         {Math.round((metrics.normalHours / 160) * 100)}%
                      </div>
                      <p className="mt-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Cumplimiento de Jornada Base</p>
                   </div>
                </div>
              </div>
            </>
          ) : (
            <div className="h-full flex flex-col items-center justify-center opacity-20">
               <Loader2 className="w-12 h-12 animate-spin mb-4" />
               <p className="font-black uppercase tracking-widest">Cargando Motor de Cálculo...</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const MetricCard = ({ icon, label, value, trend, status, bgColor }: any) => (
  <div className="bg-white p-6 rounded-[2rem] border border-slate-200 shadow-sm transition-all hover:border-indigo-300">
     <div className="flex items-center justify-between mb-4">
        <div className={`p-3 rounded-2xl ${bgColor}`}>{icon}</div>
        {trend && <span className="text-[9px] font-black uppercase text-emerald-600 bg-emerald-100 px-2 py-0.5 rounded-full">{trend}</span>}
        {status && <span className="text-[9px] font-black uppercase text-rose-600 bg-rose-100 px-2 py-0.5 rounded-full">{status}</span>}
     </div>
     <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{label}</p>
     <p className="text-2xl font-black text-slate-900 mt-1">{value}</p>
  </div>
);

const DetailRow = ({ label, value, color = "text-slate-900" }: any) => (
  <div className="flex items-center justify-between py-3 border-b border-slate-50 last:border-0">
     <span className="text-xs font-bold text-slate-500 uppercase">{label}</span>
     <span className={`text-sm font-black ${color}`}>{value}</span>
  </div>
);

export default HoursControl;
