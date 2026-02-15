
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
  Bell,
  LogOut,
  Camera,
  CheckCircle,
  AlertCircle,
  XCircle,
  Download,
  Share2,
  CalendarDays
} from 'lucide-react';

export const NAVIGATION_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: <Activity className="w-5 h-5" />, roles: ['Administrador', 'Supervisor', 'Usuario', 'Tens', 'Conductor', 'Enfermero'] },
  { id: 'calendar', label: 'Calendario', icon: <CalendarDays className="w-5 h-5" />, roles: ['Administrador', 'Supervisor', 'Usuario', 'Tens', 'Conductor', 'Enfermero'] },
  { id: 'attendance', label: 'Asistencia', icon: <Clock className="w-5 h-5" />, roles: ['Administrador', 'Supervisor', 'Usuario', 'Tens', 'Conductor', 'Enfermero'] },
  { id: 'shifts', label: 'Planificación', icon: <Calendar className="w-5 h-5" />, roles: ['Administrador', 'Supervisor'] },
  { id: 'users', label: 'Usuarios', icon: <Users className="w-5 h-5" />, roles: ['Administrador', 'Supervisor'] },
  { id: 'branches', label: 'Sucursales', icon: <MapPin className="w-5 h-5" />, roles: ['Administrador'] },
  { id: 'payroll', label: 'Remuneraciones', icon: <FileText className="w-5 h-5" />, roles: ['Administrador', 'Supervisor', 'Usuario', 'Tens', 'Conductor', 'Enfermero'] },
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
