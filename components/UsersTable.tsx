
import React from 'react';
import { User, Role } from '../types';
import { Edit2, Trash2, CheckCircle, XCircle, UserPlus, Search, Eye, Power } from 'lucide-react';

interface UsersTableProps {
  users: User[];
  onEdit: (user: User) => void;
  onDelete: (id: string) => void;
  onApprove: (id: string) => void;
  onToggleStatus: (id: string) => void;
}

const UsersTable: React.FC<UsersTableProps> = ({ users, onEdit, onDelete, onApprove, onToggleStatus }) => {
  const [filter, setFilter] = React.useState('all');
  const [search, setSearch] = React.useState('');

  const filtered = users.filter(u => {
    const matchesSearch = `${u.firstName} ${u.lastName} ${u.dni}`.toLowerCase().includes(search.toLowerCase());
    if (filter === 'all') return matchesSearch && u.status !== 'inactive';
    if (filter === 'pending') return matchesSearch && u.status === 'pending';
    if (filter === 'deleted') return matchesSearch && u.status === 'inactive';
    return matchesSearch;
  });

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
      <div className="p-6 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Gestión de Personal</h2>
          <div className="flex gap-4 mt-2">
            <button onClick={() => setFilter('all')} className={`text-xs font-bold uppercase tracking-wider ${filter === 'all' ? 'text-indigo-600 underline' : 'text-slate-400'}`}>Activos</button>
            <button onClick={() => setFilter('pending')} className={`text-xs font-bold uppercase tracking-wider ${filter === 'pending' ? 'text-indigo-600 underline' : 'text-slate-400'}`}>Pendientes</button>
            <button onClick={() => setFilter('deleted')} className={`text-xs font-bold uppercase tracking-wider ${filter === 'deleted' ? 'text-indigo-600 underline' : 'text-slate-400'}`}>Eliminados</button>
          </div>
        </div>
        
        <div className="flex gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input 
              type="text" 
              placeholder="Buscar..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none w-48 focus:w-64 transition-all"
            />
          </div>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead className="bg-slate-50 border-b border-slate-100">
            <tr>
              <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase">Colaborador</th>
              <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase">Rol / Sucursal</th>
              <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase">DNI</th>
              <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase">Estado</th>
              <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase text-right">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.map(user => (
              <tr key={user.id} className="hover:bg-slate-50/50 transition-colors">
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${user.firstName}`} className="w-9 h-9 rounded-full bg-slate-100" />
                    <div>
                      <p className="font-bold text-slate-900 text-sm">{user.firstName} {user.lastName}</p>
                      <p className="text-[10px] text-slate-400">{user.email}</p>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <div className="flex flex-col">
                    <span className="text-xs font-bold text-slate-700">{user.role}</span>
                    <span className="text-[10px] text-slate-400">{user.department}</span>
                  </div>
                </td>
                <td className="px-6 py-4 text-xs font-mono text-slate-600">{user.dni}</td>
                <td className="px-6 py-4">
                  <span className={`px-2 py-1 rounded-md text-[10px] font-bold uppercase ${
                    user.status === 'active' ? 'bg-emerald-100 text-emerald-700' : 
                    user.status === 'pending' ? 'bg-amber-100 text-amber-700' : 'bg-rose-100 text-rose-700'
                  }`}>
                    {user.status === 'active' ? 'Activo' : user.status === 'pending' ? 'Por Aprobar' : 'Inactivo'}
                  </span>
                </td>
                <td className="px-6 py-4 text-right">
                  <div className="flex justify-end gap-1">
                    {user.status === 'pending' && (
                      <button onClick={() => onApprove(user.id)} className="p-2 text-emerald-600 hover:bg-emerald-50 rounded-lg" title="Aprobar">
                        <CheckCircle className="w-4 h-4" />
                      </button>
                    )}
                    <button onClick={() => onEdit(user)} className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg">
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button onClick={() => onToggleStatus(user.id)} className={`p-2 ${user.status === 'active' ? 'text-amber-500' : 'text-emerald-500'} hover:bg-slate-50 rounded-lg`}>
                      <Power className="w-4 h-4" />
                    </button>
                    <button onClick={() => onDelete(user.id)} className="p-2 text-rose-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default UsersTable;
