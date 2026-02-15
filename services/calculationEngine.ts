
import { Attendance, Shift, Payroll, User, AssignedShift } from '../types';

export interface WorkMetrics {
  normalHours: number;
  extraHours: number;
  extraShiftsHours: number;
  delaysMinutes: number;
  earlyOutsMinutes: number;
  pendingApprovalHours: number;
}

export const calculateWorkedHours = (attendance: Attendance): number => {
  if (!attendance.clockIn || !attendance.clockOut) return 0;
  const start = new Date(attendance.clockIn).getTime();
  const end = new Date(attendance.clockOut).getTime();
  return (end - start) / (1000 * 60 * 60);
};

export const getWorkMetrics = (
  user: User,
  attendances: Attendance[],
  assignedShifts: AssignedShift[],
  shifts: Shift[],
  month: number,
  year: number
): WorkMetrics => {
  const monthlyAtts = attendances.filter(a => {
    const d = new Date(a.date);
    return d.getMonth() === month && d.getFullYear() === year && a.userId === user.id;
  });

  let metrics: WorkMetrics = {
    normalHours: 0,
    extraHours: 0,
    extraShiftsHours: 0,
    delaysMinutes: 0,
    earlyOutsMinutes: 0,
    pendingApprovalHours: 0
  };

  monthlyAtts.forEach(att => {
    // Buscar el turno asignado para ese día
    const assigned = assignedShifts.find(s => s.userId === user.id && s.date === att.date);
    const shiftInfo = shifts.find(s => s.id === assigned?.shiftId);
    
    const hours = calculateWorkedHours(att);

    if (assigned?.isExtra) {
      metrics.extraShiftsHours += hours;
    } else {
      if (hours > 8) {
        metrics.normalHours += 8;
        metrics.extraHours += (hours - 8);
      } else {
        metrics.normalHours += hours;
      }
    }

    // Cálculo de retrasos y salidas anticipadas si hay turno definido
    if (shiftInfo && att.clockIn && att.clockOut) {
      const clockIn = new Date(att.clockIn);
      const clockOut = new Date(att.clockOut);
      const [sh, sm] = shiftInfo.startTime.split(':').map(Number);
      const [eh, em] = shiftInfo.endTime.split(':').map(Number);
      
      const expectedStart = new Date(clockIn);
      expectedStart.setHours(sh, sm, 0, 0);
      
      const expectedEnd = new Date(clockOut);
      expectedEnd.setHours(eh, em, 0, 0);

      const delay = (clockIn.getTime() - expectedStart.getTime()) / (1000 * 60);
      if (delay > 5) metrics.delaysMinutes += Math.floor(delay);

      const earlyOut = (expectedEnd.getTime() - clockOut.getTime()) / (1000 * 60);
      if (earlyOut > 5) metrics.earlyOutsMinutes += Math.floor(earlyOut);
    }
  });

  return metrics;
};

export const generatePayrollForUser = (
  user: User, 
  attendances: Attendance[], 
  assignedShifts: AssignedShift[],
  shifts: Shift[],
  month: number, 
  year: number,
  hourlyRate: number = 6500
): Payroll => {
  const metrics = getWorkMetrics(user, attendances, assignedShifts, shifts, month, year);

  const gross = (metrics.normalHours * hourlyRate) + 
                (metrics.extraHours * hourlyRate * 1.5) + 
                (metrics.extraShiftsHours * hourlyRate * 1.75); // Turnos extra se pagan mejor

  const deductions = gross * 0.19; // 19% imponible aproximado

  return {
    id: `pay-${user.id}-${month}-${year}`,
    userId: user.id,
    month,
    year,
    normalHours: parseFloat(metrics.normalHours.toFixed(2)),
    extraHours: parseFloat((metrics.extraHours + metrics.extraShiftsHours).toFixed(2)),
    delaysMinutes: metrics.delaysMinutes,
    grossAmount: Math.round(gross),
    deductions: Math.round(deductions),
    netAmount: Math.round(gross - deductions)
  };
};
