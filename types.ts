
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
  
  // Visibilidad Frontal
  showDepartment: boolean;
  showBranch: boolean;
  showDates: boolean;
  showDni: boolean;
  
  // Diseño Frontal - General
  fontColor: string;
  fontSize: number;
  headerHeight: number;
  
  // Diseño Frontal - Multimedia
  avatarSize: number;
  avatarPosX: number;
  avatarPosY: number;
  qrSize: number;
  qrPosX: number;
  qrPosY: number;

  // Diseño Frontal - Textos
  namePosX: number;
  namePosY: number;
  nameSize: number;
  rolePosX: number;
  rolePosY: number;
  roleSize: number;
  fieldsPosX: number;
  fieldsPosY: number;
  fieldsSize: number;

  // Diseño Reverso - Estilo Base
  backPrimaryColor: string;
  backFontColor: string;
  
  // Diseño Reverso - Visibilidad de Elementos
  backShowAvatar: boolean;
  backShowQr: boolean;
  backShowName: boolean;
  backShowRole: boolean;
  backShowFields: boolean; // DNI, Depto, Sede
  backShowDisclaimer: boolean;
  backShowSignature: boolean;

  // Diseño Reverso - Multimedia Posiciones
  backAvatarSize: number;
  backAvatarPosX: number;
  backAvatarPosY: number;
  backQrSize: number;
  backQrPosX: number;
  backQrPosY: number;

  // Diseño Reverso - Textos Posiciones
  backNamePosX: number;
  backNamePosY: number;
  backNameSize: number;
  backRolePosX: number;
  backRolePosY: number;
  backRoleSize: number;
  backFieldsPosX: number;
  backFieldsPosY: number;
  backFieldsSize: number;

  // Diseño Reverso - Específicos (Disclaimer/Firma)
  backDisclaimerText: string;
  backDisclaimerSize: number;
  backDisclaimerPosX: number;
  backDisclaimerPosY: number;
  backSignaturePosX: number;
  backSignaturePosY: number;
  backSignatureSize: number;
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
