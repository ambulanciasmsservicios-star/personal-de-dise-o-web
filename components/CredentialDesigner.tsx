
import React, { useState } from 'react';
import { User, Branch, CredentialConfig } from '../types';
import CredentialCard from './CredentialCard';
import { 
  Palette, Layout, Type, Move, Maximize, Sliders, Save, 
  RefreshCw, Layers, Box, Columns, Square, Plus, Trash2, 
  User as UserIcon, Download, Check
} from 'lucide-react';

interface CredentialDesignerProps {
  users: User[];
  branches: Branch[];
  config: CredentialConfig;
  onConfigChange: (config: CredentialConfig) => void;
}

const CredentialDesigner: React.FC<CredentialDesignerProps> = ({ users, branches, config, onConfigChange }) => {
  const [selectedUserId, setSelectedUserId] = useState<string>(users[0]?.id || '');
  const [activeTab, setActiveTab] = useState<'front' | 'back' | 'global'>('front');

  const selectedUser = users.find(u => u.id === selectedUserId) || users[0];
  const selectedBranch = branches.find(b => b.id === selectedUser?.branchId) || branches[0];

  const updateConfig = (updates: Partial<CredentialConfig>) => {
    onConfigChange({ ...config, ...updates });
  };

  if (!selectedUser) return <div className="p-20 text-center opacity-30 font-black uppercase tracking-widest">Cargando personal...</div>;

  return (
    <div className="flex flex-col xl:flex-row gap-8 animate-in fade-in duration-500">
      {/* Panel de Previsualización */}
      <div className="flex-1 flex flex-col gap-6">
        <div className="bg-white p-8 rounded-[2.5rem] border border-slate-200 shadow-sm flex flex-col items-center justify-center min-h-[650px] relative overflow-hidden">
          <div className="absolute top-6 left-6 flex items-center gap-3">
             <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
             <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Live Preview Engine</span>
          </div>
          <CredentialCard user={selectedUser} branch={selectedBranch} config={config} />
        </div>

        <div className="bg-slate-900 p-6 rounded-[2rem] text-white flex items-center justify-between">
           <div className="flex items-center gap-4">
             <div className="p-3 bg-white/10 rounded-xl"><UserIcon className="w-5 h-5" /></div>
             <div>
               <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Personal en Pantalla</p>
               <select 
                 value={selectedUserId} 
                 onChange={e => setSelectedUserId(e.target.value)}
                 className="bg-transparent font-bold text-sm outline-none border-none p-0 cursor-pointer"
               >
                 {users.map(u => <option key={u.id} value={u.id} className="text-slate-900">{u.firstName} {u.lastName}</option>)}
               </select>
             </div>
           </div>
           <button className="bg-indigo-600 hover:bg-indigo-700 px-6 py-2.5 rounded-xl font-black text-[10px] uppercase tracking-widest flex items-center gap-2 transition-all">
              <Download className="w-4 h-4" /> Exportar Plantilla
           </button>
        </div>
      </div>

      {/* Panel de Controles */}
      <div className="w-full xl:w-96 space-y-6">
        <div className="bg-white rounded-[2.5rem] border border-slate-200 shadow-sm overflow-hidden flex flex-col h-full">
          <div className="flex border-b border-slate-100 bg-slate-50">
            <button onClick={() => setActiveTab('front')} className={`flex-1 py-4 text-[9px] font-black uppercase tracking-widest transition-all ${activeTab === 'front' ? 'bg-white text-indigo-600 border-b-2 border-indigo-600' : 'text-slate-400'}`}>Frontal</button>
            <button onClick={() => setActiveTab('back')} className={`flex-1 py-4 text-[9px] font-black uppercase tracking-widest transition-all ${activeTab === 'back' ? 'bg-white text-indigo-600 border-b-2 border-indigo-600' : 'text-slate-400'}`}>Reverso</button>
            <button onClick={() => setActiveTab('global')} className={`flex-1 py-4 text-[9px] font-black uppercase tracking-widest transition-all ${activeTab === 'global' ? 'bg-white text-indigo-600 border-b-2 border-indigo-600' : 'text-slate-400'}`}>Global</button>
          </div>

          <div className="p-8 space-y-8 overflow-y-auto custom-scrollbar max-h-[700px]">
            {activeTab === 'global' && (
               <div className="space-y-6 animate-in slide-in-from-right-4">
                  <div className="space-y-3">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">Orientación</label>
                    <div className="grid grid-cols-2 gap-2">
                      <button onClick={() => updateConfig({ orientation: 'vertical' })} className={`py-3 rounded-xl border-2 flex items-center justify-center gap-2 ${config.orientation === 'vertical' ? 'border-indigo-600 bg-indigo-50 text-indigo-600' : 'border-slate-100 text-slate-400'}`}><Box className="w-4 h-4" /> Vertical</button>
                      <button onClick={() => updateConfig({ orientation: 'horizontal' })} className={`py-3 rounded-xl border-2 flex items-center justify-center gap-2 ${config.orientation === 'horizontal' ? 'border-indigo-600 bg-indigo-50 text-indigo-600' : 'border-slate-100 text-slate-400'}`}><Columns className="w-4 h-4" /> Horizontal</button>
                    </div>
                  </div>

                  <ControlGroup title="Colores Base">
                    <div className="grid grid-cols-2 gap-4">
                      <ColorPicker label="Primario" value={config.primaryColor} onChange={v => updateConfig({ primaryColor: v })} />
                      <ColorPicker label="Texto" value={config.fontColor} onChange={v => updateConfig({ fontColor: v })} />
                    </div>
                  </ControlGroup>

                  <div className="space-y-3">
                    <label className="flex items-center gap-2 cursor-pointer p-4 bg-slate-50 rounded-2xl border border-slate-100">
                       <input type="checkbox" checked={config.isDoubleSided} onChange={e => updateConfig({ isDoubleSided: e.target.checked })} className="w-4 h-4 rounded-lg accent-indigo-600" />
                       <span className="text-[10px] font-black uppercase tracking-widest text-slate-700">Impresión Doble Cara</span>
                    </label>
                  </div>
               </div>
            )}

            {activeTab === 'front' && (
              <div className="space-y-6 animate-in slide-in-from-right-4">
                <ControlGroup title="Avatar (Foto)">
                  <Slider label="Tamaño" value={config.avatarSize} min={50} max={200} onChange={v => updateConfig({ avatarSize: v })} />
                  <div className="grid grid-cols-2 gap-4">
                    <Slider label="Eje X" value={config.avatarPosX} min={0} max={400} onChange={v => updateConfig({ avatarPosX: v })} />
                    <Slider label="Eje Y" value={config.avatarPosY} min={0} max={400} onChange={v => updateConfig({ avatarPosY: v })} />
                  </div>
                </ControlGroup>

                <ControlGroup title="Tipografía Personal">
                  <Slider label="Tamaño Nombre" value={config.nameSize} min={10} max={40} onChange={v => updateConfig({ nameSize: v })} />
                  <div className="grid grid-cols-2 gap-4">
                    <Slider label="Eje X" value={config.namePosX} min={0} max={400} onChange={v => updateConfig({ namePosX: v })} />
                    <Slider label="Eje Y" value={config.namePosY} min={0} max={400} onChange={v => updateConfig({ namePosY: v })} />
                  </div>
                </ControlGroup>

                <ControlGroup title="Código QR">
                   <Slider label="Tamaño" value={config.qrSize} min={30} max={150} onChange={v => updateConfig({ qrSize: v })} />
                </ControlGroup>
              </div>
            )}

            {activeTab === 'back' && (
              <div className="space-y-6 animate-in slide-in-from-right-4">
                 <ColorPicker label="Fondo Posterior" value={config.backPrimaryColor} onChange={v => updateConfig({ backPrimaryColor: v })} />
                 <ControlGroup title="Ajustes de Reverso">
                    <Slider label="Tamaño Firma" value={config.backSignatureSize} min={20} max={100} onChange={v => updateConfig({ backSignatureSize: v })} />
                    <div className="space-y-2">
                       <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Texto de Descargo</label>
                       <textarea 
                         value={config.backDisclaimerText} 
                         onChange={e => updateConfig({ backDisclaimerText: e.target.value })}
                         className="w-full h-24 bg-slate-50 border border-slate-100 rounded-xl p-3 text-[10px] outline-none"
                       />
                    </div>
                 </ControlGroup>
              </div>
            )}
          </div>

          <div className="p-8 border-t border-slate-100 bg-slate-50">
             <button className="w-full bg-indigo-600 text-white py-4 rounded-2xl font-black uppercase text-[10px] tracking-widest shadow-xl shadow-indigo-100 flex items-center justify-center gap-2">
                <Save className="w-4 h-4" /> Guardar Configuración
             </button>
          </div>
        </div>
      </div>
    </div>
  );
};

const ControlGroup = ({ title, children }: any) => (
  <div className="space-y-4">
     <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest border-b border-slate-50 pb-2">{title}</h4>
     {children}
  </div>
);

const Slider = ({ label, value, min, max, onChange }: any) => (
  <div className="space-y-2">
    <div className="flex justify-between items-center">
      <label className="text-[9px] font-bold text-slate-500 uppercase">{label}</label>
      <span className="text-[9px] font-black text-indigo-600">{value}px</span>
    </div>
    <input type="range" min={min} max={max} value={value} onChange={e => onChange(parseInt(e.target.value))} className="w-full h-1 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600" />
  </div>
);

const ColorPicker = ({ label, value, onChange }: any) => (
  <div className="space-y-2">
    <label className="text-[9px] font-bold text-slate-500 uppercase">{label}</label>
    <div className="flex gap-2 p-2 bg-slate-50 border border-slate-100 rounded-xl">
      <input type="color" value={value} onChange={e => onChange(e.target.value)} className="w-8 h-8 rounded-lg overflow-hidden border-none cursor-pointer" />
      <input type="text" value={value} onChange={e => onChange(e.target.value)} className="flex-1 bg-transparent text-[10px] font-mono outline-none uppercase" />
    </div>
  </div>
);

export default CredentialDesigner;
