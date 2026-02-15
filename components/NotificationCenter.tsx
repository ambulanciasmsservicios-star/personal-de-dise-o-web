
import React, { useState } from 'react';
import { Bell, Mail, Clock, ShieldCheck, Check, Settings, Power, Zap, AlertCircle } from 'lucide-react';

interface NotificationLog {
  id: string;
  title: string;
  type: 'push' | 'email';
  timestamp: string;
  status: 'sent' | 'pending';
}

const NotificationCenter: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'settings' | 'history'>('settings');
  const [settings, setSettings] = useState({
    reminders: true,
    lateAlert: true,
    bulkAssign: true,
    approvals: true
  });

  const [logs] = useState<NotificationLog[]>([
    { id: 'n1', title: 'Recordatorio de Entrada (07:55 AM)', type: 'push', timestamp: new Date().toISOString(), status: 'sent' },
    { id: 'n2', title: 'Liquidación de Sueldo Mayo disponible', type: 'email', timestamp: new Date().toISOString(), status: 'sent' },
    { id: 'n3', title: 'Alerta de Inasistencia detectada', type: 'email', timestamp: new Date().toISOString(), status: 'sent' },
  ]);

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-in slide-in-from-right-8 duration-700">
      <div className="bg-white rounded-[2.5rem] shadow-sm border border-slate-200 overflow-hidden">
        <div className="flex border-b border-slate-100">
          <button onClick={() => setActiveTab('settings')} className={`flex-1 py-5 text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === 'settings' ? 'text-indigo-600 bg-white border-b-2 border-indigo-600' : 'text-slate-400'}`}>Configuración de Alertas</button>
          <button onClick={() => setActiveTab('history')} className={`flex-1 py-5 text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === 'history' ? 'text-indigo-600 bg-white border-b-2 border-indigo-600' : 'text-slate-400'}`}>Log de Notificaciones</button>
        </div>

        <div className="p-10">
          {activeTab === 'settings' && (
            <div className="space-y-10">
               <div className="flex items-center gap-6">
                 <div className="w-20 h-20 bg-indigo-600 text-white rounded-[2rem] flex items-center justify-center shadow-2xl shadow-indigo-200">
                   <Zap className="w-10 h-10" />
                 </div>
                 <div>
                   <h2 className="text-2xl font-black text-slate-900 uppercase tracking-tight">Smart Alerts GIM</h2>
                   <p className="text-slate-500 font-medium">Gestiona cómo y cuándo quieres que el sistema te contacte.</p>
                 </div>
               </div>

               <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <SettingToggle 
                    icon={<Clock className="w-5 h-5" />} 
                    title="Recordatorio de Turno" 
                    desc="5 min antes del ingreso" 
                    checked={settings.reminders}
                    onChange={() => setSettings({...settings, reminders: !settings.reminders})}
                  />
                  <SettingToggle 
                    icon={<AlertCircle className="w-5 h-5" />} 
                    title="Alerta de Omisión" 
                    desc="Notificar si no hay marcación a tiempo" 
                    checked={settings.lateAlert}
                    onChange={() => setSettings({...settings, lateAlert: !settings.lateAlert})}
                  />
                  <SettingToggle 
                    icon={<Mail className="w-5 h-5" />} 
                    title="Envío de Liquidaciones" 
                    desc="Notificar vía Email cada mes" 
                    checked={settings.bulkAssign}
                    onChange={() => setSettings({...settings, bulkAssign: !settings.bulkAssign})}
                  />
                  <SettingToggle 
                    icon={<ShieldCheck className="w-5 h-5" />} 
                    title="Seguridad de Cuenta" 
                    desc="Alertas de inicio de sesión" 
                    checked={settings.approvals}
                    onChange={() => setSettings({...settings, approvals: !settings.approvals})}
                  />
               </div>
            </div>
          )}

          {activeTab === 'history' && (
            <div className="space-y-4">
               {logs.map(log => (
                 <div key={log.id} className="flex items-center justify-between p-5 border border-slate-100 rounded-2xl hover:border-indigo-200 transition-all bg-slate-50/30">
                   <div className="flex items-center gap-4">
                     <div className={`p-2.5 rounded-xl ${log.type === 'push' ? 'bg-indigo-50 text-indigo-600' : 'bg-emerald-50 text-emerald-600'}`}>
                       {log.type === 'push' ? <Bell className="w-5 h-5" /> : <Mail className="w-5 h-5" />}
                     </div>
                     <div>
                       <p className="font-bold text-slate-900 text-sm">{log.title}</p>
                       <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">{new Date(log.timestamp).toLocaleString()}</p>
                     </div>
                   </div>
                   <span className="flex items-center gap-1.5 px-3 py-1 bg-white border border-slate-100 rounded-full text-[9px] font-black text-emerald-600 uppercase tracking-widest shadow-sm">
                     <Check className="w-3 h-3" /> {log.status}
                   </span>
                 </div>
               ))}
            </div>
          )}
        </div>
      </div>
      
      <p className="text-center text-[10px] text-slate-400 font-bold uppercase tracking-[0.2em]">
        Integrado con OneSignal & SendGrid (Sandbox Mode)
      </p>
    </div>
  );
};

const SettingToggle = ({ icon, title, desc, checked, onChange }: any) => (
  <div className={`p-6 border-2 rounded-[2rem] transition-all flex items-start justify-between cursor-pointer group ${checked ? 'border-indigo-600 bg-indigo-50/20' : 'border-slate-100 bg-white hover:border-slate-200'}`} onClick={onChange}>
     <div className="flex gap-4">
        <div className={`p-3 rounded-2xl transition-all ${checked ? 'bg-indigo-600 text-white' : 'bg-slate-50 text-slate-400 group-hover:bg-slate-100'}`}>
          {icon}
        </div>
        <div>
          <h4 className="font-black text-slate-900 uppercase text-xs tracking-tight">{title}</h4>
          <p className="text-[10px] text-slate-500 font-medium leading-tight mt-1">{desc}</p>
        </div>
     </div>
     <div className={`w-12 h-6 rounded-full relative transition-all ${checked ? 'bg-indigo-600' : 'bg-slate-200'}`}>
        <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${checked ? 'left-7' : 'left-1'}`}></div>
     </div>
  </div>
);

export default NotificationCenter;
