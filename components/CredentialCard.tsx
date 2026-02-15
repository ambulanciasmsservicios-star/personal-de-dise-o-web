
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

  const cardBaseClasses = `bg-white border border-slate-200 shadow-2xl overflow-hidden transition-all duration-300 relative shrink-0`;
  const cardSize = isHorizontal ? 'w-[520px] h-[320px]' : 'w-[320px] h-[520px]';

  const CardFront = () => (
    <div className={`${cardBaseClasses} ${cardSize} rounded-[1.5rem]`} style={{ color: config.fontColor }}>
      {/* Header */}
      <div 
        className="absolute top-0 left-0 w-full flex items-center px-6 transition-all"
        style={{ 
          backgroundColor: config.primaryColor, 
          height: `${config.headerHeight}px` 
        }}
      >
        <div className="flex items-center gap-2 text-white/90">
          <div className="w-8 h-8 bg-white/20 backdrop-blur-md rounded-lg flex items-center justify-center font-black text-lg">M</div>
          <span className="text-[10px] font-black tracking-[0.2em] uppercase">GIM Maestro</span>
        </div>
      </div>

      {/* Avatar */}
      <div 
        className="absolute rounded-2xl border-4 border-white overflow-hidden bg-slate-100 shadow-xl transition-all"
        style={{ 
          top: `${config.avatarPosY}px`, 
          left: `${config.avatarPosX}px`,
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

      {/* Nombre */}
      <div 
        className="absolute transition-all"
        style={{ 
          top: `${config.namePosY}px`, 
          left: `${config.namePosX}px`
        }}
      >
        <h3 
          className="font-black leading-tight uppercase tracking-tight"
          style={{ fontSize: `${config.nameSize}px` }}
        >
          {user.firstName} {user.lastName}
        </h3>
      </div>

      {/* Rol */}
      <div 
        className="absolute transition-all"
        style={{ 
          top: `${config.rolePosY}px`, 
          left: `${config.rolePosX}px`
        }}
      >
        <span 
          className="inline-block px-3 py-1 rounded-full font-black uppercase tracking-widest text-white shadow-sm"
          style={{ backgroundColor: config.primaryColor, fontSize: `${config.roleSize}px` }}
        >
          {user.role}
        </span>
      </div>

      {/* Campos de Datos */}
      <div 
        className="absolute space-y-2 transition-all"
        style={{ 
          top: `${config.fieldsPosY}px`, 
          left: `${config.fieldsPosX}px`,
          fontSize: `${config.fieldsSize}px`
        }}
      >
        {config.showDni && (
          <div className="flex items-center gap-2 opacity-70">
            <ShieldCheck className="w-4 h-4" />
            <span className="font-bold uppercase">{user.dni}</span>
          </div>
        )}
        {config.showDepartment && (
          <div className="flex items-center gap-2 opacity-70">
            <Info className="w-4 h-4" />
            <span className="font-bold uppercase">{user.department}</span>
          </div>
        )}
        {config.showBranch && (
          <div className="flex items-center gap-2 opacity-70">
            <MapPin className="w-4 h-4" />
            <span className="font-bold uppercase">{branch.name}</span>
          </div>
        )}
      </div>

      {/* QR */}
      <div 
        className="absolute p-2 bg-slate-50 border border-slate-100 rounded-xl transition-all"
        style={{ 
          top: `${config.qrPosY}px`,
          left: `${config.qrPosX}px`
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

      {/* Franja Inferior Decorativa */}
      <div className="absolute bottom-0 left-0 h-2 w-full transition-all" style={{ backgroundColor: config.primaryColor }}></div>
    </div>
  );

  const CardBack = () => (
    <div 
      className={`${cardBaseClasses} ${cardSize} rounded-[1.5rem] border-none`}
      style={{ backgroundColor: config.backPrimaryColor, color: config.backFontColor }}
    >
      <div className="p-8 h-full relative">
        {/* Marcado de Seguridad GIM siempre visible o de fondo */}
        <div className="flex justify-between items-start mb-8 opacity-20 pointer-events-none">
           <div className="w-12 h-12 bg-white/10 rounded-xl flex items-center justify-center font-black">G</div>
           <div className="text-right">
             <p className="text-[10px] font-bold uppercase tracking-widest">Seguridad GIM</p>
             <p className="text-[8px] uppercase">Validación Biométrica</p>
           </div>
        </div>

        {/* Avatar Posterior */}
        {config.backShowAvatar && (
          <div 
            className="absolute rounded-2xl border-2 border-white/20 overflow-hidden bg-white/5 transition-all"
            style={{ 
              top: `${config.backAvatarPosY}px`, 
              left: `${config.backAvatarPosX}px`,
              width: `${config.backAvatarSize}px`,
              height: `${config.backAvatarSize}px`
            }}
          >
            <img 
              src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${user.firstName}`} 
              className="w-full h-full object-cover" 
              alt="Profile Back" 
            />
          </div>
        )}

        {/* Nombre Posterior */}
        {config.backShowName && (
          <div 
            className="absolute transition-all"
            style={{ 
              top: `${config.backNamePosY}px`, 
              left: `${config.backNamePosX}px`
            }}
          >
            <h3 
              className="font-black leading-tight uppercase tracking-tight"
              style={{ fontSize: `${config.backNameSize}px` }}
            >
              {user.firstName} {user.lastName}
            </h3>
          </div>
        )}

        {/* Rol Posterior */}
        {config.backShowRole && (
          <div 
            className="absolute transition-all"
            style={{ 
              top: `${config.backRolePosY}px`, 
              left: `${config.backRolePosX}px`
            }}
          >
            <span 
              className="inline-block px-3 py-1 rounded-full font-black uppercase tracking-widest text-white shadow-sm"
              style={{ backgroundColor: config.primaryColor, fontSize: `${config.backRoleSize}px` }}
            >
              {user.role}
            </span>
          </div>
        )}

        {/* Campos Posteriores */}
        {config.backShowFields && (
          <div 
            className="absolute space-y-1 transition-all"
            style={{ 
              top: `${config.backFieldsPosY}px`, 
              left: `${config.backFieldsPosX}px`,
              fontSize: `${config.backFieldsSize}px`
            }}
          >
            <div className="flex items-center gap-2 opacity-70">
              <ShieldCheck className="w-3 h-3" />
              <span className="font-bold uppercase">{user.dni}</span>
            </div>
            <div className="flex items-center gap-2 opacity-70">
              <Info className="w-3 h-3" />
              <span className="font-bold uppercase">{user.department}</span>
            </div>
            <div className="flex items-center gap-2 opacity-70">
              <MapPin className="w-3 h-3" />
              <span className="font-bold uppercase">{branch.name}</span>
            </div>
          </div>
        )}

        {/* QR Posterior */}
        {config.backShowQr && (
          <div 
            className="absolute p-2 bg-white/10 border border-white/5 rounded-xl transition-all"
            style={{ 
              top: `${config.backQrPosY}px`,
              left: `${config.backQrPosX}px`
            }}
          >
            <img 
              src={`https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(qrData)}`} 
              style={{ 
                width: `${config.backQrSize}px`,
                height: `${config.backQrSize}px`,
                filter: config.backFontColor === '#ffffff' ? 'invert(1) contrast(10)' : 'none'
              }}
              className="opacity-90"
              alt="QR Back" 
            />
          </div>
        )}

        {/* Disclaimer / Texto Reverso */}
        {config.backShowDisclaimer && (
          <div 
            className="absolute transition-all"
            style={{ 
              top: `${config.backDisclaimerPosY}px`,
              left: `${config.backDisclaimerPosX}px`,
              width: isHorizontal ? '60%' : '80%'
            }}
          >
            <p 
              className="leading-relaxed uppercase tracking-wider opacity-60"
              style={{ fontSize: `${config.backDisclaimerSize}px` }}
            >
              {config.backDisclaimerText}
            </p>
          </div>
        )}

        {/* Firma */}
        {config.backShowSignature && (
          <div 
            className="absolute transition-all"
            style={{ 
              top: `${config.backSignaturePosY}px`,
              left: `${config.backSignaturePosX}px`
            }}
          >
            <p className="text-[8px] font-bold opacity-50 uppercase mb-1">Firma Autorizada</p>
            <div 
              className="bg-white/5 rounded-lg border border-dashed border-white/20"
              style={{ 
                width: `${config.backSignatureSize * 2.5}px`, 
                height: `${config.backSignatureSize}px` 
              }}
            ></div>
          </div>
        )}

        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 opacity-20">
           <div className="px-4 py-1.5 border border-white/10 rounded-full text-[8px] font-bold tracking-widest uppercase">
             ID: {user.id.substring(0, 12)}
           </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className={`flex flex-col lg:flex-row gap-12 items-center justify-center p-8 bg-slate-200/20 rounded-[3rem] border-2 border-dashed border-slate-300`}>
      <CardFront />
      {config.isDoubleSided && <CardBack />}
    </div>
  );
};

export default CredentialCard;
