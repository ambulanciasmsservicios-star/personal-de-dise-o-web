
import React from 'react';
import { User, Branch, CredentialConfig } from '../types';
import { ShieldCheck, MapPin, Info } from 'lucide-react';

interface CredentialCardProps {
  user: User;
  branch: Branch;
  config: CredentialConfig;
}

const CredentialCard: React.FC<CredentialCardProps> = ({ user, branch, config }) => {
  const isHorizontal = config.orientation === 'horizontal';
  
  const qrData = JSON.stringify({
    uid: user.id,
    role: user.role,
    vhash: user.password_hash.substring(0, 16)
  });

  const cardBaseClasses = `bg-white border border-slate-200 shadow-2xl overflow-hidden transition-all duration-300 relative flex flex-col`;
  const cardSize = isHorizontal ? 'w-[520px] h-[320px]' : 'w-[320px] h-[520px]';

  const CardFront = () => (
    <div className={`${cardBaseClasses} ${cardSize} rounded-[1.5rem]`} style={{ color: config.fontColor }}>
      {/* Header Dinámico */}
      <div 
        className="flex items-center px-6 relative transition-all"
        style={{ 
          backgroundColor: config.primaryColor, 
          height: `${config.headerHeight}px` 
        }}
      >
        <div className="flex items-center gap-2 text-white/90">
          <div className="w-8 h-8 bg-white/20 backdrop-blur-md rounded-lg flex items-center justify-center font-black text-lg">M</div>
          <span className="text-[10px] font-black tracking-[0.2em] uppercase">GIM Maestro</span>
        </div>

        {/* Avatar Posicionable y Escalable */}
        <div 
          className="absolute rounded-2xl border-4 border-white overflow-hidden bg-slate-100 shadow-xl transition-all"
          style={{ 
            bottom: `${config.avatarPosY}px`, 
            right: isHorizontal ? '40px' : '50%',
            transform: isHorizontal ? 'none' : 'translateX(50%)',
            width: `${config.avatarSize}px`,
            height: `${config.avatarSize}px`
          }}
        >
          <img 
            src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${user.firstName}`} 
            className="w-full h-full object-cover" 
            alt="Profile" 
          />
        </div>
      </div>

      <div 
        className={`flex-1 flex flex-col relative transition-all`}
        style={{ 
          padding: `${config.textPadding}px`,
          marginTop: isHorizontal ? '0px' : `${(config.avatarSize / 2) - config.avatarPosY + 10}px`
        }}
      >
        <div className="mb-4">
          <h3 
            className="font-black leading-tight uppercase tracking-tight transition-all"
            style={{ fontSize: `${config.fontSize}px` }}
          >
            {user.firstName} {user.lastName}
          </h3>
          <span 
            className="inline-block mt-1 px-3 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-widest text-white shadow-sm"
            style={{ backgroundColor: config.primaryColor }}
          >
            {user.role}
          </span>
        </div>

        <div className="space-y-2 mt-2" style={{ fontSize: `${config.fontSize * 0.6}px` }}>
          {config.showDni && (
            <div className="flex items-center gap-2 opacity-70">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span className="font-bold uppercase">{user.dni}</span>
            </div>
          )}
          {config.showDepartment && (
            <div className="flex items-center gap-2 opacity-70">
              <Info className="w-3.5 h-3.5" />
              <span className="font-bold uppercase">{user.department}</span>
            </div>
          )}
          {config.showBranch && (
            <div className="flex items-center gap-2 opacity-70">
              <MapPin className="w-3.5 h-3.5" />
              <span className="font-bold uppercase">{branch.name}</span>
            </div>
          )}
        </div>

        {/* QR Posicionable y Escalable */}
        <div 
          className="absolute p-2 bg-slate-50 border border-slate-100 rounded-xl transition-all"
          style={{ 
            bottom: `${config.qrPosY}px`,
            right: `${config.qrPosX}px`
          }}
        >
          <img 
            src={`https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(qrData)}`} 
            style={{ 
              width: `${config.qrSize}px`,
              height: `${config.qrSize}px`
            }}
            className="mix-blend-multiply" 
            alt="QR" 
          />
        </div>

        {config.showDates && !isHorizontal && (
          <div className="mt-auto pt-4 text-left opacity-50">
            <p className="text-[8px] font-black uppercase leading-none">Vence</p>
            <p className="text-[10px] font-bold">31/12/2025</p>
          </div>
        )}
      </div>
      <div className="h-2 w-full shrink-0" style={{ backgroundColor: config.primaryColor }}></div>
    </div>
  );

  const CardBack = () => (
    <div className={`${cardBaseClasses} ${cardSize} rounded-[1.5rem] bg-slate-900 text-white p-8 border-none`}>
      <div className="flex-1 flex flex-col">
        <div className="flex justify-between items-start mb-8">
           <div className="w-12 h-12 bg-white/10 rounded-xl flex items-center justify-center font-black">G</div>
           <div className="text-right">
             <p className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest">Seguridad GIM</p>
             <p className="text-[8px] text-slate-500 uppercase">Validación Biométrica</p>
           </div>
        </div>

        <div className="space-y-4">
          <p className="text-[9px] text-slate-400 leading-relaxed uppercase tracking-wider">
            Esta credencial es personal e intransferible. Su uso está sujeto a los reglamentos de seguridad de la institución. En caso de extravío, favor contactar a soporte@gim.com
          </p>
          <div className="h-[1px] w-full bg-white/10"></div>
          <div className="flex items-center gap-4">
             <div>
               <p className="text-[8px] font-bold text-slate-500 uppercase mb-1">Firma Autorizada</p>
               <div className="w-32 h-12 bg-white/5 rounded-lg border border-dashed border-white/20"></div>
             </div>
             <div>
               <p className="text-[8px] font-bold text-slate-500 uppercase mb-1">Fecha Emisión</p>
               <p className="text-[10px] font-bold">{new Date().toLocaleDateString()}</p>
             </div>
          </div>
        </div>
        
        <div className="mt-auto flex justify-center">
           <div className="px-4 py-1.5 border border-white/10 rounded-full text-[8px] font-bold tracking-widest uppercase text-slate-400">
             Validar en: app.gim.cl/verify
           </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className={`flex flex-col lg:flex-row gap-8 items-center justify-center p-4 bg-slate-100/50 rounded-[2rem] border-2 border-dashed border-slate-200`}>
      <CardFront />
      {config.isDoubleSided && <CardBack />}
    </div>
  );
};

export default CredentialCard;
