
import React from 'react';
import { User, Attendance, AssignedShift } from '../types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { Clock, Users, MapPin, CheckCircle, AlertCircle, TrendingUp } from 'lucide-react';

const data = [
  { name: 'Lun', horas: 8.5, extras: 2 },
  { name: 'Mar', horas: 9, extras: 1 },
  { name: 'Mie', horas: 8, extras: 0 },
  { name: 'Jue', horas: 9.5, extras: 3 },
  { name: 'Vie', horas: 8, extras: 1 },
  { name: 'Sab', horas: 4, extras: 0 },
  { name: 'Dom', horas: 0, extras: 0 },
];

interface DashboardProps {
  user: User;
  stats: {
    totalEmployees: number;
    activeBranches: number;
    pendingRequests: number;
    todayAttendance: number;
  }
}

const Dashboard: React.FC<DashboardProps> = ({ user, stats }) => {
  const isManagement = user.role === 'Administrador' || user.role === 'Supervisor';

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Bienvenido, {user.firstName}</h1>
          <p className="text-slate-500">Resumen del estado operacional de hoy.</p>
        </div>
        <div className="flex items-center gap-3 bg-white p-2 px-4 rounded-2xl shadow-sm border border-slate-200 text-sm font-medium">
          <span className="flex h-2 w-2 rounded-full bg-emerald-500"></span>
          Sistema Operativo
          <span className="text-slate-400">|</span>
          {new Date().toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' })}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
        <KpiCard icon={<Clock className="text-indigo-600" />} label="Hrs este mes" value="168.5" trend="+12%" bgColor="bg-indigo-50" />
        <KpiCard icon={<TrendingUp className="text-emerald-600" />} label="Hrs extras" value="14.2" trend="+3.1" bgColor="bg-emerald-50" />
        {isManagement ? (
          <>
            <KpiCard icon={<Users className="text-amber-600" />} label="Personal activo" value={stats.totalEmployees.toString()} bgColor="bg-amber-50" />
            <KpiCard icon={<AlertCircle className="text-rose-600" />} label="Sol. Pendientes" value={stats.pendingRequests.toString()} trend="Crítico" bgColor="bg-rose-50" />
          </>
        ) : (
          <>
            <KpiCard icon={<CheckCircle className="text-emerald-600" />} label="Puntualidad" value="98%" bgColor="bg-emerald-50" />
            <KpiCard icon={<AlertCircle className="text-rose-600" />} label="Retrasos" value="2" bgColor="bg-rose-50" />
          </>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-bold text-slate-800">Desempeño Semanal</h3>
            <select className="text-xs font-bold bg-slate-50 border-none rounded-lg p-2 outline-none cursor-pointer">
              <option>Esta Semana</option>
              <option>Semana Pasada</option>
            </select>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data}>
                <defs>
                  <linearGradient id="colorHrs" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#4f46e5" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} />
                <Tooltip 
                  contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)'}} 
                />
                <Area type="monotone" dataKey="horas" stroke="#4f46e5" strokeWidth={3} fillOpacity={1} fill="url(#colorHrs)" />
                <Area type="monotone" dataKey="extras" stroke="#10b981" strokeWidth={3} fillOpacity={0} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
          <h3 className="font-bold text-slate-800 mb-6">Próximo Turno</h3>
          <div className="bg-slate-50 rounded-xl p-5 border border-slate-100 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-500/5 rounded-full -mr-12 -mt-12"></div>
            <div className="relative">
              <div className="flex items-center justify-between mb-4">
                <span className="px-2 py-1 bg-indigo-100 text-indigo-700 rounded-md text-[10px] font-bold uppercase tracking-wider">Turno Día</span>
                <span className="text-xs text-slate-400">Mañana, 08:00 AM</span>
              </div>
              <p className="text-2xl font-bold text-slate-900 mb-1">08:00 — 18:00</p>
              <p className="text-sm text-slate-500 mb-4 flex items-center gap-1">
                <MapPin className="w-3 h-3" /> Sede Central Santiago
              </p>
              <div className="flex -space-x-2">
                {[1,2,3].map(i => (
                  <img key={i} src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${i}`} className="w-6 h-6 rounded-full border-2 border-white" alt="Team" />
                ))}
                <div className="w-6 h-6 rounded-full border-2 border-white bg-slate-200 flex items-center justify-center text-[10px] font-bold">+2</div>
              </div>
            </div>
          </div>
          
          <div className="mt-6 space-y-4">
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Actividad Reciente</h4>
            {[1,2,3].map(i => (
              <div key={i} className="flex gap-3">
                <div className="w-1 h-8 bg-slate-100 rounded-full mt-1"></div>
                <div>
                  <p className="text-sm font-semibold text-slate-800">Marcación de Salida</p>
                  <p className="text-xs text-slate-500">Ayer, 18:05 PM - Válido</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

const KpiCard = ({ icon, label, value, trend, bgColor }: { icon: React.ReactNode, label: string, value: string, trend?: string, bgColor: string }) => (
  <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 group hover:border-indigo-300 transition-all">
    <div className="flex items-center justify-between mb-4">
      <div className={`p-3 rounded-xl ${bgColor}`}>
        {icon}
      </div>
      {trend && (
        <span className={`text-xs font-bold px-2 py-1 rounded-full ${trend.includes('+') ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'}`}>
          {trend}
        </span>
      )}
    </div>
    <h4 className="text-slate-500 text-sm font-medium">{label}</h4>
    <p className="text-2xl font-bold text-slate-900">{value}</p>
  </div>
);

export default Dashboard;
