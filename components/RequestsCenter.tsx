
import React, { useState } from 'react';
import { SystemRequest } from '../types';
import { MessageSquare, Clock, CheckCircle2, XCircle, AlertCircle, Calendar } from 'lucide-react';

const MOCK_REQUESTS: SystemRequest[] = [
  { id: 'r1', userId: 'u3', type: 'revision', status: 'pending', details: 'Olvidé marcar salida ayer a las 18:00', date: '2024-05-14', createdAt: '2024-05-15T10:00:00Z' },
  { id: 'r2', userId: 'u3', type: 'extra_shift', status: 'pending', details: 'Solicito cubrir turno de noche mañana por emergencia', date: '2024-05-16', createdAt: '2024-05-15T11:30:00Z' },
  { id: 'r3', userId: 'u2', type: 'overtime', status: 'approved', details: 'Terminando informe mensual', date: '2024-05-10', createdAt: '2024-05-10T19:00:00Z' },
];

const RequestsCenter: React.FC = () => {
  const [requests, setRequests] = useState<SystemRequest[]>(MOCK_REQUESTS);

  const handleAction = (id: string, status: 'approved' | 'rejected') => {
    setRequests(prev => prev.map(r => r.id === id ? { ...r, status } : r));
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Centro de Solicitudes</h2>
          <p className="text-slate-500">Gestiona revisiones de asistencia, turnos extras y cambios.</p>
        </div>
        <div className="flex items-center gap-2 bg-white px-4 py-2 rounded-xl border border-slate-200">
          <span className="text-sm font-bold text-amber-600 bg-amber-50 px-2 py-0.5 rounded-lg">
            {requests.filter(r => r.status === 'pending').length} Pendientes
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {requests.map(req => (
          <div key={req.id} className={`bg-white rounded-2xl border ${
            req.status === 'pending' ? 'border-amber-200 shadow-amber-50' : 'border-slate-200'
          } shadow-sm overflow-hidden flex flex-col md:flex-row`}>
            
            <div className={`w-2 shrink-0 ${
              req.status === 'pending' ? 'bg-amber-400' : req.status === 'approved' ? 'bg-emerald-400' : 'bg-rose-400'
            }`}></div>

            <div className="p-6 flex-1 flex flex-col justify-between">
              <div>
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-slate-100 rounded-lg text-slate-500">
                      {req.type === 'revision' ? <Clock className="w-5 h-5" /> : 
                       req.type === 'extra_shift' ? <Calendar className="w-5 h-5" /> : <MessageSquare className="w-5 h-5" />}
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-900 uppercase tracking-tight">
                        {req.type.replace('_', ' ')}
                      </p>
                      <p className="text-xs text-slate-400">Enviada el {new Date(req.createdAt).toLocaleDateString()}</p>
                    </div>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase ${
                    req.status === 'pending' ? 'bg-amber-100 text-amber-700' : 
                    req.status === 'approved' ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'
                  }`}>
                    {req.status === 'pending' ? 'Pendiente' : req.status === 'approved' ? 'Aprobado' : 'Rechazado'}
                  </span>
                </div>
                
                <p className="text-slate-700 text-sm bg-slate-50 p-3 rounded-xl mb-4 italic border-l-4 border-slate-200">
                  "{req.details}"
                </p>
                
                <div className="flex items-center gap-4 text-xs font-medium text-slate-500">
                  <span className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5" /> Fecha Efectiva: {req.date}</span>
                </div>
              </div>

              {req.status === 'pending' && (
                <div className="mt-6 flex gap-2">
                  <button 
                    onClick={() => handleAction(req.id, 'approved')}
                    className="flex-1 bg-emerald-600 text-white py-2.5 rounded-xl text-sm font-bold flex items-center justify-center gap-2 hover:bg-emerald-700 shadow-lg shadow-emerald-100"
                  >
                    <CheckCircle2 className="w-4 h-4" /> Aprobar
                  </button>
                  <button 
                    onClick={() => handleAction(req.id, 'rejected')}
                    className="flex-1 bg-white text-rose-600 border border-rose-200 py-2.5 rounded-xl text-sm font-bold flex items-center justify-center gap-2 hover:bg-rose-50"
                  >
                    <XCircle className="w-4 h-4" /> Rechazar
                  </button>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default RequestsCenter;
