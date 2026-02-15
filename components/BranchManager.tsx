
import React, { useState } from 'react';
import { Branch } from '../types';
import { MapPin, Plus, Search, Edit3, Trash2, Navigation, Layers, Globe, MoreVertical } from 'lucide-react';
import BranchModal from './BranchModal';

interface BranchManagerProps {
  branches: Branch[];
  onSave: (branch: Branch) => void;
  onDelete: (id: string) => void;
}

const BranchManager: React.FC<BranchManagerProps> = ({ branches, onSave, onDelete }) => {
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingBranch, setEditingBranch] = useState<Branch | null>(null);

  const filtered = branches.filter(b => b.name.toLowerCase().includes(search.toLowerCase()) || b.address.toLowerCase().includes(search.toLowerCase()));

  const handleEdit = (branch: Branch) => {
    setEditingBranch(branch);
    setIsModalOpen(true);
  };

  const handleAddNew = () => {
    setEditingBranch(null);
    setIsModalOpen(true);
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="bg-white p-8 rounded-[2.5rem] border border-slate-200 shadow-sm flex flex-col md:flex-row items-center justify-between gap-8">
        <div className="flex items-center gap-6">
          <div className="p-4 bg-indigo-600 text-white rounded-[1.5rem] shadow-xl shadow-indigo-100">
            <Globe className="w-7 h-7" />
          </div>
          <div>
            <h2 className="text-2xl font-black text-slate-900 uppercase tracking-tight">Sedes y Sucursales</h2>
            <p className="text-sm text-slate-500 font-medium tracking-tight">Gestiona el geoperímetro de cada punto de operación.</p>
          </div>
        </div>
        <div className="flex items-center gap-3 w-full md:w-auto">
          <div className="relative flex-1 md:w-64">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input 
              placeholder="Buscar sede..." 
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-bold outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
            />
          </div>
          <button 
            onClick={handleAddNew}
            className="bg-slate-900 text-white px-6 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-800 transition-all flex items-center gap-2 shadow-xl shadow-slate-200"
          >
            <Plus className="w-4 h-4" /> Nueva Sede
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map(branch => (
          <div key={branch.id} className="bg-white rounded-[2.5rem] border border-slate-200 shadow-sm overflow-hidden group hover:border-indigo-300 transition-all flex flex-col">
            <div className="h-32 bg-slate-100 relative overflow-hidden">
               {/* Simulación de mapa estático de fondo */}
               <div className="absolute inset-0 opacity-20 pointer-events-none">
                  <div className="w-full h-full bg-[radial-gradient(#4f46e5_1px,transparent_1px)] [background-size:20px_20px]"></div>
               </div>
               <div className="absolute inset-0 flex items-center justify-center">
                  <div className="p-3 bg-white rounded-2xl shadow-xl">
                     <MapPin className="w-6 h-6 text-indigo-600" />
                  </div>
               </div>
               <div className="absolute bottom-3 right-3">
                  <span className="px-3 py-1 bg-white/80 backdrop-blur-md rounded-full text-[8px] font-black uppercase tracking-widest text-slate-600 border border-slate-200/50">
                    Radio: {branch.radius}m
                  </span>
               </div>
            </div>
            
            <div className="p-8 flex-1 flex flex-col">
               <div className="flex justify-between items-start mb-4">
                  <div>
                     <h3 className="text-lg font-black text-slate-900 uppercase leading-tight">{branch.name}</h3>
                     <p className="text-xs text-slate-500 font-medium mt-1 line-clamp-1">{branch.address}</p>
                  </div>
               </div>

               <div className="space-y-3 pt-4 border-t border-slate-50 mt-auto">
                  <div className="flex items-center justify-between text-[9px] font-black text-slate-400 uppercase tracking-widest">
                     <span>Coordenadas</span>
                     <span className="text-slate-900 font-mono">{branch.latitude.toFixed(4)}, {branch.longitude.toFixed(4)}</span>
                  </div>
                  
                  <div className="flex gap-2 pt-2">
                     <button 
                       onClick={() => handleEdit(branch)}
                       className="flex-1 py-3 bg-indigo-50 text-indigo-600 rounded-xl text-[9px] font-black uppercase tracking-widest hover:bg-indigo-600 hover:text-white transition-all flex items-center justify-center gap-2"
                     >
                        <Edit3 className="w-4 h-4" /> Editar
                     </button>
                     <button 
                       onClick={() => onDelete(branch.id)}
                       className="p-3 bg-rose-50 text-rose-600 rounded-xl hover:bg-rose-600 hover:text-white transition-all"
                     >
                        <Trash2 className="w-4 h-4" />
                     </button>
                  </div>
               </div>
            </div>
          </div>
        ))}

        {filtered.length === 0 && (
          <div className="col-span-full py-24 text-center space-y-4 opacity-30">
             <Navigation className="w-16 h-16 mx-auto text-slate-400" />
             <p className="font-black uppercase tracking-widest text-slate-900">No se encontraron sedes operativas</p>
          </div>
        )}
      </div>

      {isModalOpen && (
        <BranchModal 
          branch={editingBranch} 
          onClose={() => setIsModalOpen(false)} 
          onSave={(b) => {
            onSave(b);
            setIsModalOpen(false);
          }} 
        />
      )}
    </div>
  );
};

export default BranchManager;
