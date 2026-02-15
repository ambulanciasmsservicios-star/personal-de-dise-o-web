
import React, { useState } from 'react';
import { Attendance, User, Role } from '../types';
import { Search, Calendar, Map, Camera, Eye, Filter, Download, X, MapPin } from 'lucide-react';

interface AttendanceHistoryProps {
  attendances: Attendance[];
  users: User[];
  currentUser: User;
}

const AttendanceHistory: React.FC<AttendanceHistoryProps> = ({ attendances, users, currentUser }) => {
  const [selectedAtt, setSelectedAtt] = useState<Attendance | null>(null);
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
          return (
            <div key={att.id} className="bg-white rounded-[2rem] border border-slate-200 shadow-sm overflow-hidden hover:border-indigo-400 transition-all group cursor-pointer" onClick={() => setSelectedAtt(att)}>
              <div className="relative h-40 bg-slate-100">
                {att.photoIn ? (
                  <img src={att.photoIn} className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-500" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-slate-300"><Camera className="w-12 h-12" /></div>
                )}
                <div className="absolute top-4 left-4">
                  <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest text-white ${att.isOutsidePerimeter ? 'bg-rose-500' : 'bg-emerald-500'}`}>
                    {att.isOutsidePerimeter ? 'Fuera Rango' : 'Perímetro OK'}
                  </span>
                </div>
              </div>
              <div className="p-6">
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
                <div className="flex items-center gap-2 pt-4 border-t border-slate-50">
                   <MapPin className="w-3.5 h-3.5 text-slate-400" />
                   <span className="text-[10px] font-bold text-slate-500 uppercase truncate">GPS: {att.latIn.toFixed(4)}, {att.lngIn.toFixed(4)}</span>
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
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white w-full max-w-4xl rounded-[2.5rem] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
            <div className="flex flex-col md:flex-row h-full">
               <div className="md:w-1/2 bg-slate-100 relative">
                 <img src={selectedAtt.photoIn} className="w-full h-full object-cover" />
                 <button onClick={() => setSelectedAtt(null)} className="absolute top-6 left-6 bg-white/20 backdrop-blur-md text-white p-3 rounded-2xl hover:bg-white/40 transition-all">
                   <X className="w-5 h-5" />
                 </button>
               </div>
               <div className="md:w-1/2 p-10 space-y-8">
                  <div className="flex justify-between items-start">
                    <div>
                      <h2 className="text-2xl font-black text-slate-900 uppercase tracking-tight">Detalle de Marcación</h2>
                      <p className="text-slate-500 font-medium">Registro Biométrico Folio {selectedAtt.id.split('-').pop()}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-6">
                    <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Hora Exacta</p>
                      <p className="text-lg font-bold text-slate-900">{new Date(selectedAtt.clockIn).toLocaleTimeString()}</p>
                    </div>
                    <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Fecha</p>
                      <p className="text-lg font-bold text-slate-900">{selectedAtt.date}</p>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="flex items-center gap-4">
                      <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl"><Map className="w-5 h-5" /></div>
                      <div>
                        <p className="text-xs font-black text-slate-400 uppercase tracking-widest">Coordenadas de Origen</p>
                        <p className="text-sm font-bold text-slate-700">{selectedAtt.latIn}, {selectedAtt.lngIn}</p>
                      </div>
                    </div>
                    <div className="p-6 bg-indigo-50/50 border border-indigo-100 rounded-3xl">
                       <p className="text-[10px] font-black text-indigo-400 uppercase tracking-[0.2em] mb-3">Geolocalización In-Browser</p>
                       <div className="w-full h-32 bg-slate-200 rounded-2xl overflow-hidden flex items-center justify-center text-slate-400 italic text-xs">
                          Map View Preview (Static Coords)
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
    </div>
  );
};

export default AttendanceHistory;
