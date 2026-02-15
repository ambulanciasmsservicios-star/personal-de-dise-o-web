
import React, { useState } from 'react';
import { User, Payroll } from '../types';
import { FileText, Download, TrendingUp, AlertCircle, ChevronDown, Check } from 'lucide-react';
import { generatePayrollForUser } from '../services/calculationEngine';

interface PayrollManagerProps {
  users: User[];
  attendances: any[];
}

const PayrollManager: React.FC<PayrollManagerProps> = ({ users, attendances }) => {
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth());
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());

  // Fetch assigned shifts and shifts from localStorage to satisfy the generatePayrollForUser signature
  const assignedShifts = JSON.parse(localStorage.getItem('GIM_CALENDAR_EVENTS') || '[]');
  const shifts = JSON.parse(localStorage.getItem('GIM_SHIFTS') || '[]');

  // Fixed missing arguments: added assignedShifts and shifts to the generatePayrollForUser call
  const mockPayrolls = users.map(u => generatePayrollForUser(u, attendances, assignedShifts, shifts, selectedMonth, selectedYear));

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-amber-50 text-amber-600 rounded-xl">
            <TrendingUp className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-900">Emisión de Remuneraciones</h2>
            <p className="text-sm text-slate-500">Cálculo automático basado en asistencia y turnos extras.</p>
          </div>
        </div>
        
        <div className="flex gap-3">
          <select 
            value={selectedMonth} 
            onChange={(e) => setSelectedMonth(parseInt(e.target.value))}
            className="bg-slate-50 border border-slate-200 p-2 rounded-xl text-sm font-bold outline-none"
          >
            <option value={4}>Mayo</option>
            <option value={5}>Junio</option>
          </select>
          <button className="bg-slate-900 text-white px-5 py-2 rounded-xl text-sm font-bold flex items-center gap-2 shadow-lg shadow-slate-200">
            <Check className="w-4 h-4" /> Cerrar Mes
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {mockPayrolls.map(pay => {
          const user = users.find(u => u.id === pay.userId);
          return (
            <div key={pay.id} className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden group hover:border-indigo-400 transition-all">
              <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center font-bold text-indigo-600 text-xs">
                    {user?.firstName[0]}
                  </div>
                  <p className="font-bold text-slate-900 text-sm">{user?.firstName} {user?.lastName}</p>
                </div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{pay.year}/{pay.month + 1}</span>
              </div>
              
              <div className="p-5 space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-3 bg-slate-50 rounded-xl">
                    <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">Horas Totales</p>
                    <p className="text-lg font-bold text-slate-900">{pay.normalHours + pay.extraHours}h</p>
                  </div>
                  <div className="p-3 bg-emerald-50 rounded-xl">
                    <p className="text-[10px] font-bold text-emerald-400 uppercase mb-1">Hrs Extras</p>
                    <p className="text-lg font-bold text-emerald-700">{pay.extraHours}h</p>
                  </div>
                </div>

                <div className="space-y-2 py-2">
                  <div className="flex justify-between text-xs font-medium text-slate-500">
                    <span>Bruto Imponible</span>
                    <span className="text-slate-900">${pay.grossAmount.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-xs font-medium text-slate-500">
                    <span>Descuentos Prev.</span>
                    <span className="text-rose-600">-${pay.deductions.toLocaleString()}</span>
                  </div>
                  {pay.delaysMinutes > 0 && (
                    <div className="flex justify-between text-xs font-medium text-rose-500 italic">
                      <span className="flex items-center gap-1"><AlertCircle className="w-3 h-3" /> Multa Retrasos</span>
                      <span>-${(pay.delaysMinutes * 100).toLocaleString()}</span>
                    </div>
                  )}
                </div>

                <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                  <div>
                    <p className="text-[10px] font-bold text-indigo-400 uppercase">Líquido a Pagar</p>
                    <p className="text-2xl font-bold text-slate-900">${pay.netAmount.toLocaleString()}</p>
                  </div>
                  <button className="p-3 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-all shadow-md shadow-indigo-100">
                    <Download className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default PayrollManager;
