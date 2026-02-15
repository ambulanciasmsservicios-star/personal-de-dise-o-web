
import React, { useState, useEffect } from 'react';
import { SystemRequest, User, Attendance, AssignedShift, Shift } from '../types';
import { MessageSquare, Clock, CheckCircle2, XCircle, AlertCircle, Calendar, Plus, Loader2, TrendingUp, Filter, Search } from 'lucide-react';
import { authService } from '../services/authService';

const RequestsCenter: React.FC = () => {
  const [requests, setRequests] = useState<SystemRequest[]>([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [users, setUsers] = useState<User[]>([]);
  const [activeUser, setActiveUser] = useState<User | null>(null);

  // Nuevo formulario
  const [newRequest, setNewRequest] = useState<Partial<SystemRequest>>({
    type: 'revision',
    details: '',
    date: new Date().toISOString().split('T')[0],
    startTime: '08:00',
    endTime: '18:00',
    isOvertimeConfirmed: false
  });

  useEffect(() => {
    const session = localStorage.getItem('GIM_SESSION');
    if (session) setActiveUser(JSON.parse(session));
    setUsers(authService.getUsers());
    const saved = JSON.parse(localStorage.getItem('GIM_REQUESTS_DB') || '[]');
    setRequests(saved);
  }, []);

  const handleAction = (id: string, status: 'approved' | 'rejected') => {
    const updated = requests.map(r => r.id === id ? { ...r, status } : r);
    setRequests(updated);
    localStorage.setItem('GIM_REQUESTS_DB', JSON.stringify(updated));
  };

  const handleCreate = async () => {
    if (!activeUser) return;
    setLoading(true);
    await new Promise(r => setTimeout(r, 800));

    // Cálculo automático de horas si es extra/overtime
    let total = 0;
    if (newRequest.startTime && newRequest.endTime) {
      const start = new Date(`2000-01-01T${newRequest.startTime}`);
      const end = new Date(`2000-01-01T${newRequest.endTime}`);
      total = (end.getTime() - start.getTime()) / (1000 * 60 * 60);
    }

    const req: SystemRequest = {
      id: `req-${Date.now()}`,
      userId: activeUser.id,
      type: newRequest.type as any,
      status: 'pending',
      details: newRequest.details || '',
      date: newRequest.date || '',
      createdAt: new Date().toISOString(),
      startTime: newRequest.startTime,
      endTime: newRequest.endTime,
      totalHours: total,
      isOvertimeConfirmed: newRequest.isOvertimeConfirmed
    };

    const updated = [req, ...requests];
    setRequests(updated);
    localStorage.setItem('GIM_REQUESTS_DB', JSON.stringify(updated));
    setLoading(false);
    setShowAddModal(false);
  };

  const getBadgeColor = (status: string) => {
    if (status === 'pending') return 'bg-amber-100 text-amber-700';
    if (status === 'approved') return 'bg-emerald-100 text-emerald-700';
    return 'bg-rose-100 text-rose-700';
  };

  const isAdmin = activeUser?.role === 'Administrador' || activeUser?.role === 'Supervisor';

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-[2.5rem] border border-slate-200 shadow-sm flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-indigo-600 text-white rounded-2xl shadow-lg">
            <MessageSquare className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-black text-slate-900 uppercase tracking-tight">Centro de Solicitudes</h2>
            <p className="text-sm text-slate-500 font-medium">Gestión de turnos extras, horas extras y revisiones.</p>
          </div>
        </div>
        <button 
          onClick={() => setShowAddModal(true)}
          className="bg-indigo-600 text-white px-6 py-2.5 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-indigo-700 shadow-xl shadow-indigo-100 transition-all flex items-center gap-2"
        >
          <Plus className="w-4 h-4" /> Nueva Solicitud
        </button>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {requests.map(req => {
          const user = users.find(u => u.id === req.userId);
          return (
            <div key={req.id} className="bg-white rounded-[2rem] border border-slate-200 shadow-sm overflow-hidden flex flex-col group hover:border-indigo-300 transition-all">
              <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                <div className="flex items-center gap-3">
                  <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${user?.firstName}`} className="w-8 h-8 rounded-full bg-white shadow-sm" />
                  <div>
                    <p className="text-xs font-bold text-slate-900">{user?.firstName} {user?.lastName}</p>
                    <p className="text-[9px] text-slate-400 font-black uppercase">{req.type.replace('_', ' ')}</p>
                  </div>
                </div>
                <span className={`px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest ${getBadgeColor(req.status)}`}>
                  {req.status}
                </span>
              </div>
              
              <div className="p-6 space-y-4">
                <p className="text-xs text-slate-600 font-medium bg-slate-50 p-4 rounded-xl italic border-l-2 border-indigo-200 leading-relaxed">"{req.details}"</p>
                
                <div className="grid grid-cols-2 gap-3">
                   <div className="p-3 bg-white border border-slate-100 rounded-xl">
                      <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest mb-1">Fecha</p>
                      <p className="text-xs font-bold text-slate-700 flex items-center gap-1.5"><Calendar className="w-3.5 h-3.5" /> {req.date}</p>
                   </div>
                   <div className="p-3 bg-white border border-slate-100 rounded-xl">
                      <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest mb-1">Total Calculado</p>
                      <p className="text-xs font-bold text-indigo-600 flex items-center gap-1.5"><Clock className="w-3.5 h-3.5" /> {req.totalHours?.toFixed(1)} hrs</p>
                   </div>
                </div>

                {isAdmin && req.status === 'pending' && (
                  <div className="flex gap-2 pt-2">
                    <button onClick={() => handleAction(req.id, 'approved')} className="flex-1 bg-emerald-600 text-white py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-emerald-700 transition-all">Aprobar</button>
                    <button onClick={() => handleAction(req.id, 'rejected')} className="flex-1 bg-white text-rose-600 border border-rose-100 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-rose-50 transition-all">Rechazar</button>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {showAddModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white w-full max-w-lg rounded-[2.5rem] shadow-2xl overflow-hidden animate-in zoom-in-95">
             <div className="p-8 border-b border-slate-100 bg-slate-50">
                <h3 className="text-xl font-black text-slate-900 uppercase">Enviar Solicitud Especial</h3>
                <p className="text-xs text-slate-500 font-medium">Aprobación de sobretiempos o turnos no programados.</p>
             </div>
             
             <div className="p-8 space-y-6">
                <div className="space-y-2">
                   <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Tipo de Solicitud</label>
                   <select 
                      value={newRequest.type}
                      onChange={e => setNewRequest({...newRequest, type: e.target.value as any})}
                      className="w-full bg-slate-50 border border-slate-200 p-3 rounded-2xl text-xs font-bold outline-none"
                   >
                      <option value="extra_shift">Solicitud de Turno Extra</option>
                      <option value="overtime">Solicitud de Horas Extras</option>
                      <option value="revision">Revisión de Marcación</option>
                   </select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                   <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Entrada Real</label>
                      <input type="time" value={newRequest.startTime} onChange={e => setNewRequest({...newRequest, startTime: e.target.value})} className="w-full bg-slate-50 border border-slate-200 p-3 rounded-2xl text-xs font-bold outline-none" />
                   </div>
                   <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Salida Real</label>
                      <input type="time" value={newRequest.endTime} onChange={e => setNewRequest({...newRequest, endTime: e.target.value})} className="w-full bg-slate-50 border border-slate-200 p-3 rounded-2xl text-xs font-bold outline-none" />
                   </div>
                </div>

                <div className="space-y-2">
                   <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Motivo / Justificación</label>
                   <textarea 
                      placeholder="Explique el motivo del sobretiempo o turno..."
                      value={newRequest.details}
                      onChange={e => setNewRequest({...newRequest, details: e.target.value})}
                      className="w-full h-24 bg-slate-50 border border-slate-200 p-4 rounded-2xl text-xs font-medium outline-none"
                   />
                </div>

                <div className="p-4 bg-indigo-50 rounded-2xl border border-indigo-100 flex items-center justify-between">
                   <div className="flex items-center gap-3">
                      <TrendingUp className="w-5 h-5 text-indigo-600" />
                      <span className="text-[10px] font-black text-indigo-600 uppercase">Cálculo Sugerido</span>
                   </div>
                   <span className="text-sm font-black text-indigo-700">8.0 hrs</span>
                </div>

                <div className="flex gap-4">
                   <button onClick={() => setShowAddModal(false)} className="flex-1 py-4 bg-slate-100 text-slate-600 rounded-2xl font-black uppercase text-[10px] tracking-widest">Cancelar</button>
                   <button onClick={handleCreate} disabled={loading} className="flex-[2] py-4 bg-indigo-600 text-white rounded-2xl font-black uppercase text-[10px] tracking-widest shadow-xl shadow-indigo-100 flex items-center justify-center gap-2">
                      {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Enviar Solicitud'}
                   </button>
                </div>
             </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default RequestsCenter;
