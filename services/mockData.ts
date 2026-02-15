
import { User, Role, Branch, Shift, ShiftType, AssignedShift, Attendance } from '../types';

export const MOCK_BRANCHES: Branch[] = [
  { id: 'b1', name: 'Sede Central - Santiago', address: 'Av. Libertador 1234', latitude: -33.4489, longitude: -70.6693, radius: 100 },
  { id: 'b2', name: 'Sucursal Norte', address: 'Calle 10 Norte 567', latitude: -33.4000, longitude: -70.6000, radius: 50 },
];

export const MOCK_USERS: User[] = [
  // Fixed missing password_hash and password_texto_plano properties
  { 
    id: 'u1', 
    firstName: 'Admin', 
    lastName: 'Sistema', 
    email: 'admin@gim.com', 
    role: Role.ADMIN, 
    branchId: 'b1', 
    dni: '12.345.678-9', 
    department: 'IT', 
    hiringDate: '2023-01-01', 
    status: 'active',
    password_hash: '5e884898da28047151d0e56f8dc6292773603d0d6aabbdd62a11ef721d1542d8',
    password_texto_plano: 'password'
  },
  { 
    id: 'u2', 
    firstName: 'Elena', 
    lastName: 'Gomez', 
    email: 'elena@gim.com', 
    role: Role.SUPERVISOR, 
    branchId: 'b1', 
    dni: '15.678.901-2', 
    department: 'Operaciones', 
    hiringDate: '2023-03-15', 
    status: 'active',
    password_hash: '5e884898da28047151d0e56f8dc6292773603d0d6aabbdd62a11ef721d1542d8',
    password_texto_plano: 'password'
  },
  { 
    id: 'u3', 
    firstName: 'Juan', 
    lastName: 'Perez', 
    email: 'juan@gim.com', 
    role: Role.USER, 
    branchId: 'b2', 
    dni: '18.901.234-5', 
    department: 'Enfermería', 
    hiringDate: '2024-02-10', 
    status: 'active',
    password_hash: '5e884898da28047151d0e56f8dc6292773603d0d6aabbdd62a11ef721d1542d8',
    password_texto_plano: 'password'
  },
];

export const MOCK_SHIFTS: Shift[] = [
  { id: 's1', type: ShiftType.DAY, startTime: '08:00', endTime: '18:00', duration: 10 },
  { id: 's2', type: ShiftType.NIGHT, startTime: '20:00', endTime: '08:00', duration: 12 },
  { id: 's3', type: ShiftType.FREE, startTime: '00:00', endTime: '00:00', duration: 0 },
];

export const MOCK_ASSIGNED_SHIFTS: AssignedShift[] = [
  { id: 'as1', userId: 'u3', shiftId: 's1', date: new Date().toISOString().split('T')[0], isExtra: false, status: 'approved' },
];

export const MOCK_ATTENDANCE: Attendance[] = [
  { 
    id: 'att1', 
    userId: 'u3', 
    date: '2024-05-15', 
    clockIn: '2024-05-15T08:05:00Z', 
    clockOut: '2024-05-15T18:00:00Z', 
    latIn: -33.4000, 
    lngIn: -70.6000, 
    isOutsidePerimeter: false, 
    status: 'present',
    // Added missing Attendance properties
    type: 'NORMAL',
    validationStatus: 'VALIDADO'
  }
];
