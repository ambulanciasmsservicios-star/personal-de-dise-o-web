
import React, { useState, useEffect } from 'react';
import { User, Payroll, AssignedShift, Attendance, Shift } from '../types';
import { authService } from '../services/authService';
import { generatePayrollForUser } from '../services/calculationEngine';
import { Receipt, Download, Mail, CheckCircle, FileText, Loader2, Search, Filter, Printer, ExternalLink } from 'lucide-react';

const PayrollV2: React.FC = () => {
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth());
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [users, setUsers] = useState<User[]>([]);
  const [payrolls, setPayrolls] = useState<Payroll[]>([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');

  const loadData = () => {
    setLoading(true);
    setTimeout(() => {
      const loadedUsers = authService.getUsers().filter(u => u.status === 'active');
      const attendances = JSON.parse(localStorage.getItem('GIM_ATTENDANCE_DB') || '[]');
      const events = JSON.parse(localStorage.getItem('GIM_CALENDAR_EVENTS') || '[]');
      const shifts = JSON.parse(localStorage.getItem('GIM_SHIFTS') || '[]');
      
      const generated = loadedUsers.map(u => generatePayrollForUser(u, attendances, events, shifts, selectedMonth, selectedYear));
      setPayrolls(generated);
      setUsers(loadedUsers);
      setLoading(false);
    }, 1000);
  };

  useEffect(() => {
    loadData();
  }, [selectedMonth, selectedYear]);

  const handleExport = (pay: Payroll) => {
    alert(`Generando PDF formal de liquidación para Folio: ${pay.id}. Descarga iniciada.`);
  };

  const handleSendEmail = (pay: Payroll) => {
    const user = users.find(u => u.id === pay.userId);
    alert(`Enviando liquidación de mayo 2024 al correo corporativo: ${user?.email}`);
  };

  const filtered = payrolls.filter(p => {
    const user = users.find(u => u.id === p.userId);
    return `${user?.firstName} ${user?.lastName}`.toLowerCase().includes(search.toLowerCase());
  });

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-[2.5rem] border border-slate-200 shadow-sm flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-indigo-600 text-white rounded-2xl shadow-lg">
            <Receipt className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-black text-slate-900 uppercase tracking-tight">Emisión de Liquidaciones</h2>
            <p className="text-sm text-slate-500 font-medium">Periodo de pago y cumplimiento tributario.</p>
          </div>
        </div>
        
        <div className="flex items-center gap-3">
          <div className="relative">
            <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <select 
              value={selectedMonth}
              onChange={e => setSelectedMonth(parseInt(e.target.value))}
              className="pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-bold outline-none"
            >
              {['Ene','Feb','Mar','Abr','May','Jun','Jul','Ago','Sep','Oct','Nov','Dic'].map((m, i) => (
                <option key={i} value={i}>{m} {selectedYear}</option>
              ))}
            </select>
          </div>
          <button className="bg-indigo-600 text-white px-6 py-2.5 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-indigo-700 transition-all flex items-center gap-2 shadow-xl shadow-indigo-100">
            <Printer className="w-4 h-4" /> Masivo PDF
          </button>
        </div>
      </div>

      <div className="bg-white rounded-[2.5rem] border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
           <div className="relative w-full md:w-80">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input 
                placeholder="Buscar por nombre..." 
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="w-full pl-11 pr-4 py-2.5 bg-white border border-slate-200 rounded-2xl text-xs font-bold outline-none"
              />
           </div>
           <div className="hidden md:flex items-center gap-2 text-[10px] font-black text-slate-400 uppercase">
              <CheckCircle className="w-4 h-4 text-emerald-500" /> Motor de cálculo sincronizado
           </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50 text-[10px] font-black text-slate-400 uppercase tracking-widest border-b border-slate-100">
              <tr>
                <th className="px-8 py-5">Colaborador</th>
                <th className="px-8 py-5">Hrs (N/E)</th>
                <th className="px-8 py-5">Bruto</th>
                <th className="px-8 py-5">Líquido</th>
                <th className="px-8 py-5 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr><td colSpan={5} className="py-20 text-center"><Loader2 className="w-10 h-10 animate-spin mx-auto opacity-20" /></td></tr>
              ) : filtered.map(pay => {
                const user = users.find(u => u.id === pay.userId);
                return (
                  <tr key={pay.id} className="hover:bg-slate-50 transition-all group">
                    <td className="px-8 py-5">
                      <div className="flex items-center gap-3">
                        <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${user?.firstName}`} className="w-10 h-10 rounded-full bg-slate-100" />
                        <div>
                          <p className="text-sm font-bold text-slate-900">{user?.firstName} {user?.lastName}</p>
                          <p className="text-[10px] text-slate-400 font-bold uppercase">{user?.dni}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-8 py-5 font-mono text-xs text-slate-600">
                      {pay.normalHours}h / <span className="text-indigo-600">{pay.extraHours}h</span>
                    </td>
                    <td className="px-8 py-5 font-bold text-xs text-slate-400">${pay.grossAmount.toLocaleString()}</td>
                    <td className="px-8 py-5">
                      <span className="text-base font-black text-slate-900">${pay.netAmount.toLocaleString()}</span>
                    </td>
                    <td className="px-8 py-5 text-right">
                      <div className="flex justify-end gap-2">
                        <button onClick={() => handleExport(pay)} className="p-3 bg-slate-50 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-2xl transition-all" title="Descargar PDF">
                          <Download className="w-5 h-5" />
                        </button>
                        <button onClick={() => handleSendEmail(pay)} className="p-3 bg-slate-50 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-2xl transition-all" title="Enviar Email">
                          <Mail className="w-5 h-5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default PayrollV2;
