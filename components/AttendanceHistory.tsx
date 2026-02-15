
import React, { useState } from 'react';
import { Attendance, User, Role } from '../types';
import { Search, Calendar, Map, Camera, Eye, Filter, Download, X, MapPin, Trash2, Edit3, ShieldAlert, UserCheck } from 'lucide-react';
import AttendanceEditModal from './AttendanceEditModal';

interface AttendanceHistoryProps {
  attendances: Attendance[];
  users: User[];
  currentUser: User;
  onDelete?: (id: string) => void;
  onUpdate?: (updated: Attendance) => void;
}

const AttendanceHistory: React.FC<AttendanceHistoryProps> = ({ attendances, users, currentUser, onDelete, onUpdate }) => {
  const [selectedAtt, setSelectedAtt] = useState<Attendance | null>(null);
  const [editingAtt, setEditingAtt] = useState<Attendance | null>(null);
  const [search, setSearch] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  const [selectedUserFilter, setSelectedUserFilter] = useState(currentUser.role === Role.ADMIN || currentUser.role === Role.SUPERVISOR ? 'all' : currentUser.id);

  const isAdmin = currentUser.role === Role.ADMIN || currentUser.role === Role.SUPERVISOR;

  const filtered = attendances.filter(a => {
    const user = users.find(u => u.id === a.userId);
    const matchesUser = selectedUserFilter === 'all' ? true : a.userId === selectedUserFilter;
    const matchesSearch = user ? `${user.firstName} ${user.lastName}`.toLowerCase().includes(search.toLowerCase()) : true;
    const matchesDate = dateFilter ? a.date === dateFilter : true;
    return matchesUser && matchesSearch && matchesDate;
  });

  const handleDelete = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!onDelete) return;
    if (confirm('¿Está seguro de eliminar este registro de asistencia permanentemente? Esta acción no se puede deshacer.')) {
      onDelete(id);
    }
  };

  const handleEdit = (att: Attendance, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingAtt(att);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-700">
      {/* Header & Filters */}
      <div className="bg-white p-6 rounded-[2rem] border border-slate-200 shadow-sm">
        <div className="flex flex-col lg:flex-row gap-4 items-end">
          {isAdmin && (
            <div className="flex-1 space-y-2 w-full">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Colaborador</label>
              <select 
                value={selectedUserFilter}
                onChange={e => setSelectedUserFilter(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 p-3 rounded-2xl text-xs font-bold outline-none"
              >
                <option value="all">Todos los registros</option>
                {users.map(u => <option key={u.id} value={u.id}>{u.firstName} {u.lastName}</option>)}
              </select>
            </div>
          )}
          <div className="flex-1 space-y-2 w-full">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Filtrar por Fecha</label>
            <div className="relative">
              <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input 
                type="date" 
                value={dateFilter}
                onChange={e => setDateFilter(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 pl-10 pr-4 py-2.5 rounded-2xl text-xs font-bold outline-none" 
              />
            </div>
          </div>
          <div className="flex-1 space-y-2 w-full">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Búsqueda Rápida</label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input 
                placeholder="Nombre o RUT..." 
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 pl-10 pr-4 py-2.5 rounded-2xl text-xs font-bold outline-none" 
              />
            </div>
          </div>
          <button className="bg-slate-900 text-white p-3 rounded-2xl hover:bg-slate-800 transition-all shadow-lg">
            <Download className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* History Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map(att => {
          const user = users.find(u => u.id === att.userId);
          const isManual = !!att.registeredById;

          return (
            <div 
              key={att.id} 
              className={`bg-white rounded-[2rem] border-2 shadow-sm overflow-hidden hover:border-indigo-400 transition-all group cursor-pointer relative flex flex-col ${isManual ? 'border-indigo-100' : 'border-slate-100'}`} 
              onClick={() => setSelectedAtt(att)}
            >
              {/* Acciones para Admin */}
              {isAdmin && (
                <div className="absolute top-4 right-4 z-10 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                   <button 
                     onClick={(e) => handleEdit(att, e)}
                     className="p-2.5 bg-white/90 backdrop-blur-md rounded-xl shadow-lg text-indigo-600 hover:bg-indigo-600 hover:text-white transition-all"
                   >
                     <Edit3 className="w-4 h-4" />
                   </button>
                   <button 
                     onClick={(e) => handleDelete(att.id, e)}
                     className="p-2.5 bg-white/90 backdrop-blur-md rounded-xl shadow-lg text-rose-600 hover:bg-rose-600 hover:text-white transition-all"
                   >
                     <Trash2 className="w-4 h-4" />
                   </button>
                </div>
              )}

              <div className="relative h-40 bg-slate-100">
                {att.photoIn ? (
                  <img src={att.photoIn} className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-500" />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center text-slate-300 gap-2 bg-slate-50">
                    <UserCheck className="w-12 h-12" />
                    <span className="text-[9px] font-black uppercase tracking-widest">Manual Entry</span>
                  </div>
                )}
                <div className="absolute top-4 left-4 flex flex-col gap-2">
                  <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest text-white ${att.isOutsidePerimeter ? 'bg-rose-500' : 'bg-emerald-500'}`}>
                    {att.isOutsidePerimeter ? 'Fuera Rango' : 'Perímetro OK'}
                  </span>
                  {isManual && (
                    <span className="px-3 py-1 bg-indigo-600 text-white rounded-full text-[10px] font-black uppercase tracking-widest shadow-lg flex items-center gap-1.5">
                      <ShieldAlert className="w-3 h-3" /> Admin
                    </span>
                  )}
                </div>
              </div>

              <div className="p-6 flex-1 flex flex-col">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <p className="text-xs font-black text-slate-400 uppercase tracking-tighter">Entrada Registrada</p>
                    <p className="text-xl font-black text-slate-900">{new Date(att.clockIn).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{att.date}</p>
                    <p className="text-xs font-bold text-indigo-600">{user?.firstName} {user?.lastName}</p>
                  </div>
                </div>

                {isManual && (
                   <div className="mt-auto pt-4 border-t border-slate-50">
                      <p className="text-[9px] font-black text-indigo-400 uppercase tracking-widest mb-1">Registro Administrativo</p>
                      <p className="text-[10px] text-slate-500 font-bold">Por: {att.registeredByName}</p>
                   </div>
                )}

                <div className="mt-auto pt-4 flex items-center gap-2 border-t border-slate-50">
                   <MapPin className="w-3.5 h-3.5 text-slate-400" />
                   <span className="text-[10px] font-bold text-slate-500 uppercase truncate">GPS: {isManual ? 'Validación Admin' : `${att.latIn.toFixed(4)}, ${att.lngIn.toFixed(4)}`}</span>
                   <button className="ml-auto text-indigo-600 p-2 bg-indigo-50 rounded-xl group-hover:bg-indigo-600 group-hover:text-white transition-all">
                     <Eye className="w-4 h-4" />
                   </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Detail Modal */}
      {selectedAtt && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white w-full max-w-4xl rounded-[2.5rem] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
            <div className="flex flex-col md:flex-row h-full">
               <div className="md:w-1/2 bg-slate-100 relative">
                 {selectedAtt.photoIn ? (
                   <img src={selectedAtt.photoIn} className="w-full h-full object-cover" />
                 ) : (
                   <div className="w-full h-full flex flex-col items-center justify-center text-slate-300 gap-4">
                     <UserCheck className="w-20 h-20" />
                     <span className="font-black uppercase tracking-[0.2em]">Registro Administrativo</span>
                   </div>
                 )}
                 <button onClick={() => setSelectedAtt(null)} className="absolute top-6 left-6 bg-white/20 backdrop-blur-md text-white p-3 rounded-2xl hover:bg-white/40 transition-all">
                   <X className="w-5 h-5" />
                 </button>
               </div>
               <div className="md:w-1/2 p-10 space-y-8">
                  <div className="flex justify-between items-start">
                    <div>
                      <h2 className="text-2xl font-black text-slate-900 uppercase tracking-tight">Detalle de Marcación</h2>
                      <p className="text-slate-500 font-medium">Registro Folio {selectedAtt.id.split('-').pop()}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-6">
                    <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Hora de Entrada</p>
                      <p className="text-lg font-bold text-slate-900">{new Date(selectedAtt.clockIn).toLocaleTimeString()}</p>
                    </div>
                    <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Hora de Salida</p>
                      <p className="text-lg font-bold text-slate-900">{selectedAtt.clockOut ? new Date(selectedAtt.clockOut).toLocaleTimeString() : 'En curso...'}</p>
                    </div>
                  </div>

                  {selectedAtt.registeredByName && (
                    <div className="p-4 bg-indigo-50 border border-indigo-100 rounded-2xl">
                      <p className="text-[9px] font-black text-indigo-400 uppercase tracking-widest mb-1">Acción Administrativa</p>
                      <p className="text-sm font-bold text-indigo-900">Validado manualmente por: {selectedAtt.registeredByName}</p>
                    </div>
                  )}

                  <div className="space-y-4">
                    <div className="flex items-center gap-4">
                      <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl"><Map className="w-5 h-5" /></div>
                      <div>
                        <p className="text-xs font-black text-slate-400 uppercase tracking-widest">Coordenadas de Origen</p>
                        <p className="text-sm font-bold text-slate-700">{selectedAtt.registeredById ? 'Sede Base' : `${selectedAtt.latIn}, ${selectedAtt.lngIn}`}</p>
                      </div>
                    </div>
                  </div>

                  <button 
                    onClick={() => setSelectedAtt(null)}
                    className="w-full bg-slate-900 text-white py-4 rounded-2xl font-black uppercase text-xs tracking-widest hover:bg-slate-800 transition-all shadow-xl shadow-slate-200"
                  >
                    Cerrar Detalle
                  </button>
               </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal de Edición */}
      {editingAtt && onUpdate && (
        <AttendanceEditModal 
          attendance={editingAtt} 
          onClose={() => setEditingAtt(null)} 
          onSave={(updated) => {
            onUpdate(updated);
            setEditingAtt(null);
          }} 
        />
      )}
    </div>
  );
};

export default AttendanceHistory;
