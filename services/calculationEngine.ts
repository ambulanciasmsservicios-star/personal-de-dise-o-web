
import { Attendance, Shift, Payroll, User } from '../types';

export const calculateWorkedHours = (attendance: Attendance): number => {
  if (!attendance.clockIn || !attendance.clockOut) return 0;
  const start = new Date(attendance.clockIn).getTime();
  const end = new Date(attendance.clockOut).getTime();
  return (end - start) / (1000 * 60 * 60);
};

export const calculateDelay = (attendance: Attendance, expectedShift: Shift): number => {
  const clockInDate = new Date(attendance.clockIn);
  const [expH, expM] = expectedShift.startTime.split(':').map(Number);
  const expectedDate = new Date(attendance.clockIn);
  expectedDate.setHours(expH, expM, 0, 0);

  const diffMs = clockInDate.getTime() - expectedDate.getTime();
  return diffMs > 0 ? Math.floor(diffMs / (1000 * 60)) : 0;
};

export const generatePayrollForUser = (
  user: User, 
  attendances: Attendance[], 
  month: number, 
  year: number,
  hourlyRate: number = 5000
): Payroll => {
  const monthlyAtts = attendances.filter(a => {
    const d = new Date(a.date);
    return d.getMonth() === month && d.getFullYear() === year;
  });

  let normalHours = 0;
  let extraHours = 0;
  let totalDelay = 0;

  monthlyAtts.forEach(att => {
    const hours = calculateWorkedHours(att);
    if (hours > 8) {
      normalHours += 8;
      extraHours += (hours - 8);
    } else {
      normalHours += hours;
    }
    // Mocking delay calc as we don't have shift schedule linked here for simplicity
    if (att.status === 'late') totalDelay += 15; 
  });

  const gross = (normalHours * hourlyRate) + (extraHours * hourlyRate * 1.5);
  const deductions = gross * 0.2; // 20% mock deductions

  return {
    id: `pay-${user.id}-${month}-${year}`,
    userId: user.id,
    month,
    year,
    normalHours: parseFloat(normalHours.toFixed(2)),
    extraHours: parseFloat(extraHours.toFixed(2)),
    delaysMinutes: totalDelay,
    grossAmount: Math.round(gross),
    deductions: Math.round(deductions),
    netAmount: Math.round(gross - deductions)
  };
};
