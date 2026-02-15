
export enum Role {
  ADMIN = 'Administrador',
  SUPERVISOR = 'Supervisor',
  USER = 'Usuario',
  VISIT = 'Visita',
  TENS = 'Tens',
  DRIVER = 'Conductor',
  NURSE = 'Enfermero'
}

export enum ShiftType {
  DAY = 'Día',
  NIGHT = 'Noche',
  FREE = 'Libre',
  SHORT = 'Corto',
  LONG = 'Largo'
}

export interface CredentialConfig {
  primaryColor: string;
  orientation: 'vertical' | 'horizontal';
  isDoubleSided: boolean;
  showDepartment: boolean;
  showBranch: boolean;
  showDates: boolean;
  showDni: boolean;
  // Propiedades de Diseño Avanzado
  fontColor: string;
  fontSize: number;
  avatarSize: number;
  qrSize: number;
  headerHeight: number;
  avatarPosY: number; // Offset desde el header
  qrPosX: number;
  qrPosY: number;
  textPadding: number;
}

export interface User {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  password_hash: string;
  password_texto_plano: string;
  role: Role;
  branchId: string;
  avatar?: string;
  dni: string;
  department: string;
  hiringDate: string;
  status: 'active' | 'pending' | 'inactive';
  lastLogin?: string;
  // Configuración de credencial persistente por usuario
  credentialConfig?: CredentialConfig;
}

export interface AccessLog {
  id: string;
  userId: string;
  email: string;
  timestamp: string;
  ip: string;
  result: 'SUCCESS' | 'FAILURE';
  browser: string;
}

export interface Branch {
  id: string;
  name: string;
  address: string;
  latitude: number;
  longitude: number;
  radius: number;
}

export interface Shift {
  id: string;
  type: ShiftType;
  startTime: string;
  endTime: string;
  duration: number;
}

export interface AssignedShift {
  id: string;
  userId: string;
  shiftId: string;
  date: string;
  isExtra: boolean;
  status: 'pending' | 'approved' | 'rejected';
}

export interface Attendance {
  id: string;
  userId: string;
  date: string;
  clockIn: string;
  clockOut?: string;
  photoIn?: string;
  photoOut?: string;
  latIn: number;
  lngIn: number;
  isOutsidePerimeter: boolean;
  status: 'present' | 'late' | 'early_out' | 'no_shift';
}

export interface SystemRequest {
  id: string;
  userId: string;
  type: 'revision' | 'shift_change' | 'extra_shift' | 'overtime';
  status: 'pending' | 'approved' | 'rejected';
  details: string;
  date: string;
  createdAt: string;
}

export interface Payroll {
  id: string;
  userId: string;
  month: number;
  year: number;
  normalHours: number;
  extraHours: number;
  delaysMinutes: number;
  grossAmount: number;
  deductions: number;
  netAmount: number;
}

export interface AuditLog {
  id: string;
  executorId: string;
  timestamp: string;
  action: string;
  details: string;
}
