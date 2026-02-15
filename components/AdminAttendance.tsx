
import React, { useState } from 'react';
import { User, Attendance } from '../types';
import { Shield, Clock, Check, Loader2, User as UserIcon, Search } from 'lucide-react';

interface AdminAttendanceProps {
  users: User[];
  onRecord: (userId: string, type: 'in' | 'out') => void;
}

const AdminAttendance: React.FC<AdminAttendanceProps> = ({ users, onRecord }) => {
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState<string | null>(null);

  const filtered = users.filter(u => 
    `${u.firstName} ${u.lastName} ${u.dni}`.toLowerCase().includes(search.toLowerCase()) && u.status === 'active'
  );

  const handleAction = async (userId: string, type: 'in' | 'out') => {
    setLoading(`${userId}-${type}`);
    await new Promise(r => setTimeout(r, 800));
    onRecord(userId, type);
    setLoading(null);
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
      <div className="p-6 border-b border-slate-100 bg-slate-900 text-white flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-indigo-500 rounded-lg">
            <Shield className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold">Registro Administrativo</h2>
            <p className="text-[10px] text-slate-400 uppercase font-bold tracking-widest">Sin validación GPS / Biometría</p>
          </div>
        </div>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
          <input 
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Buscar personal..." 
            className="bg-slate-800 border-none pl-10 pr-4 py-2 rounded-xl text-sm outline-none focus:ring-2 focus:ring-indigo-500 w-full md:w-64" 
          />
        </div>
      </div>

      <div className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map(u => (
            <div key={u.id} className="p-4 border border-slate-100 rounded-2xl hover:border-indigo-200 transition-all group">
              <div className="flex items-center gap-3 mb-4">
                <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${u.firstName}`} className="w-10 h-10 rounded-full bg-slate-50" />
                <div className="flex-1">
                  <p className="font-bold text-slate-900 text-sm leading-tight">{u.firstName} {u.lastName}</p>
                  <p className="text-[10px] text-slate-400 font-bold uppercase">{u.role}</p>
                </div>
              </div>
              <div className="flex gap-2">
                <button 
                  onClick={() => handleAction(u.id, 'in')}
                  disabled={!!loading}
                  className="flex-1 bg-slate-50 text-slate-900 py-2.5 rounded-xl text-xs font-bold hover:bg-emerald-500 hover:text-white transition-all flex items-center justify-center gap-2"
                >
                  {loading === `${u.id}-in` ? <Loader2 className="w-3 h-3 animate-spin" /> : <Clock className="w-3 h-3" />} Marcar Entrada
                </button>
                <button 
                  onClick={() => handleAction(u.id, 'out')}
                  disabled={!!loading}
                  className="flex-1 bg-slate-50 text-slate-900 py-2.5 rounded-xl text-xs font-bold hover:bg-amber-500 hover:text-white transition-all flex items-center justify-center gap-2"
                >
                  {loading === `${u.id}-out` ? <Loader2 className="w-3 h-3 animate-spin" /> : <Check className="w-3 h-3" />} Marcar Salida
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default AdminAttendance;
