
import React from 'react';
import { 
  Users, 
  MapPin, 
  Calendar, 
  Clock, 
  FileText, 
  CreditCard, 
  Activity, 
  Settings,
  CalendarDays,
  PlusCircle,
  BarChart3,
  Receipt,
  AlertTriangle,
  UserCheck
} from 'lucide-react';

export const NAVIGATION_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: <Activity className="w-5 h-5" />, roles: ['Administrador', 'Supervisor', 'Usuario', 'Tens', 'Conductor', 'Enfermero'] },
  { id: 'calendar', label: 'Mi Calendario', icon: <CalendarDays className="w-5 h-5" />, roles: ['Administrador', 'Supervisor', 'Usuario', 'Tens', 'Conductor', 'Enfermero'] },
  { id: 'attendance', label: 'Mi Asistencia', icon: <Clock className="w-5 h-5" />, roles: ['Administrador', 'Supervisor', 'Usuario', 'Tens', 'Conductor', 'Enfermero'] },
  { id: 'admin_attendance', label: 'Registro Manual', icon: <UserCheck className="w-5 h-5" />, roles: ['Administrador', 'Supervisor'] },
  { id: 'extra_shifts', label: 'Turnos Extra', icon: <PlusCircle className="w-5 h-5" />, roles: ['Administrador', 'Supervisor'] },
  { id: 'delay_control', label: 'Control Retrasos', icon: <AlertTriangle className="w-5 h-5" />, roles: ['Administrador', 'Supervisor'] },
  { id: 'hours_control', label: 'Control de Horas', icon: <BarChart3 className="w-5 h-5" />, roles: ['Administrador', 'Supervisor'] },
  { id: 'payroll_v2', label: 'Liquidaciones', icon: <Receipt className="w-5 h-5" />, roles: ['Administrador', 'Supervisor', 'Usuario', 'Tens', 'Conductor', 'Enfermero'] },
  { id: 'shifts', label: 'Planificación Base', icon: <Calendar className="w-5 h-5" />, roles: ['Administrador', 'Supervisor'] },
  { id: 'users', label: 'Usuarios', icon: <Users className="w-5 h-5" />, roles: ['Administrador', 'Supervisor'] },
  { id: 'branches', label: 'Sucursales', icon: <MapPin className="w-5 h-5" />, roles: ['Administrador'] },
  { id: 'credentials', label: 'Credenciales', icon: <CreditCard className="w-5 h-5" />, roles: ['Administrador', 'Usuario', 'Tens', 'Conductor', 'Enfermero'] },
  { id: 'audit', label: 'Auditoría', icon: <Settings className="w-5 h-5" />, roles: ['Administrador'] },
];

export const SHIFT_COLORS = {
  'Día': 'bg-blue-100 text-blue-700 border-blue-200',
  'Noche': 'bg-indigo-100 text-indigo-700 border-indigo-200',
  'Libre': 'bg-slate-100 text-slate-500 border-slate-200',
  'Corto': 'bg-emerald-100 text-emerald-700 border-emerald-200',
  'Largo': 'bg-amber-100 text-amber-700 border-amber-200',
};

export const MOCK_API_DELAY = 800;
