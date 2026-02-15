
import React, { useState, useEffect } from 'react';
import { User, Attendance, Branch, Role, CredentialConfig } from './types';
import { MOCK_BRANCHES, MOCK_ATTENDANCE } from './services/mockData';
import { auditService } from './services/auditService';
import { authService } from './services/authService';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import AttendanceClock from './components/AttendanceClock';
import AttendanceHistory from './components/AttendanceHistory';
import NotificationCenter from './components/NotificationCenter';
import CredentialCard from './components/CredentialCard';
import UsersTable from './components/UsersTable';
import UserEditModal from './components/UserEditModal';
import ShiftPlanner from './components/ShiftPlanner';
import ShiftCalendar from './components/ShiftCalendar';
import PayrollManager from './components/PayrollManager';
import RequestsCenter from './components/RequestsCenter';
import AdminAttendance from './components/AdminAttendance';
import Login from './pages/Login';
import Register from './pages/Register';
import { 
  Loader2, Settings2, Download, Palette, Layout as LayoutIcon, Eye, 
  User as UserIcon, Type, Move, Maximize, Sliders, Save, RefreshCw
} from 'lucide-react';

const DEFAULT_CRED_CONFIG: CredentialConfig = {
  primaryColor: '#4f46e5',
  orientation: 'vertical',
  isDoubleSided: true,
  showDepartment: true,
  showBranch: true,
  showDates: true,
  showDni: true,
  fontColor: '#0f172a',
  fontSize: 20,
  avatarSize: 96,
  qrSize: 64,
  headerHeight: 96,
  avatarPosY: -48,
  qrPosX: 24,
  qrPosY: 24,
  textPadding: 24
};

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [view, setView] = useState<'login' | 'register' | 'app'>('login');
  const [activeTab, setActiveTab] = useState('dashboard');
  const [users, setUsers] = useState<User[]>([]);
  const [attendances, setAttendances] = useState<Attendance[]>(MOCK_ATTENDANCE);
  const [isInitializing, setIsInitializing] = useState(true);
  const [exporting, setExporting] = useState(false);
  
  // Credentials State
  const [credSelectedUserId, setCredSelectedUserId] = useState<string>('');
  const [credConfig, setCredConfig] = useState<CredentialConfig>(DEFAULT_CRED_CONFIG);

  const [editingUser, setEditingUser] = useState<User | null>(null);

  const loadData = () => {
    const loadedUsers = authService.getUsers();
    setUsers(loadedUsers);
  };

  useEffect(() => {
    const session = localStorage.getItem('GIM_SESSION');
    if (session) {
      const savedUser = JSON.parse(session);
      setUser(savedUser);
      setView('app');
    }
    loadData();
    setIsInitializing(false);
  }, []);

  useEffect(() => {
    if (user) {
      setCredSelectedUserId(user.id);
      setCredConfig(user.credentialConfig || DEFAULT_CRED_CONFIG);
    }
  }, [user]);

  const handleLoginSuccess = (loggedInUser: User) => {
    setUser(loggedInUser);
    localStorage.setItem('GIM_SESSION', JSON.stringify(loggedInUser));
    setView('app');
    auditService.log(loggedInUser.id, 'AUTH_SESSION_START', 'Sesión iniciada correctamente');
  };

  const handleLogout = () => {
    if (user) auditService.log(user.id, 'AUTH_LOGOUT', 'Cierre de sesión manual');
    localStorage.removeItem('GIM_SESSION');
    setUser(null);
    setView('login');
  };

  const handleUpdateUser = (updatedUser: User) => {
    const updatedList = users.map(u => u.id === updatedUser.id ? updatedUser : u);
    authService.saveUsers(updatedList);
    setUsers(updatedList);
    setEditingUser(null);
    auditService.log(user?.id || 'sys', 'USER_UPDATE', `Perfil de ${updatedUser.firstName} actualizado.`);
  };

  const saveCredentialDesign = () => {
    const targetUser = users.find(u => u.id === credSelectedUserId);
    if (targetUser) {
      const updatedUser = { ...targetUser, credentialConfig: credConfig };
      handleUpdateUser(updatedUser);
      alert('Diseño de credencial guardado para ' + targetUser.firstName);
    }
  };

  const handleCredUserChange = (userId: string) => {
    setCredSelectedUserId(userId);
    const target = users.find(u => u.id === userId);
    if (target) {
      setCredConfig(target.credentialConfig || DEFAULT_CRED_CONFIG);
    }
  };

  const handleAttendanceRecord = (type: 'in' | 'out', data: Partial<Attendance>) => {
    if (type === 'in') {
      const newAtt: Attendance = {
        id: `att-${Date.now()}`,
        userId: user!.id,
        date: data.date!,
        clockIn: data.clockIn!,
        photoIn: data.photoIn,
        latIn: data.latIn!,
        lngIn: data.lngIn!,
        isOutsidePerimeter: data.isOutsidePerimeter!,
        status: 'present',
      };
      setAttendances(prev => [newAtt, ...prev]);
    } else {
      setAttendances(prev => prev.map(a => 
        (a.userId === user!.id && !a.clockOut) ? { ...a, clockOut: data.clockOut, photoOut: data.photoOut } : a
      ));
    }
  };

  if (isInitializing) return <div className="h-screen w-screen flex items-center justify-center bg-slate-900"><Loader2 className="w-10 h-10 animate-spin text-indigo-400" /></div>;
  if (view === 'login') return <Login onLoginSuccess={handleLoginSuccess} onGoToRegister={() => setView('register')} />;
  if (view === 'register') return <Register onGoToLogin={() => setView('login')} />;
  if (!user) return null;

  const isAdmin = user.role === Role.ADMIN || user.role === Role.SUPERVISOR;
  const currentBranch = MOCK_BRANCHES.find(b => b.id === user.branchId) || MOCK_BRANCHES[0];
  const activeAttendance = attendances.find(a => a.userId === user.id && !a.clockOut) || null;
  const credUser = users.find(u => u.id === credSelectedUserId) || user;

  return (
    <Layout user={user} activeTab={activeTab} setActiveTab={setActiveTab} onLogout={handleLogout}>
      {activeTab === 'dashboard' && <Dashboard user={user} stats={{ totalEmployees: users.length, activeBranches: MOCK_BRANCHES.length, pendingRequests: 4, todayAttendance: attendances.length }} />}
      
      {activeTab === 'calendar' && <ShiftCalendar currentUser={user} />}

      {activeTab === 'attendance' && (
        <div className="space-y-12">
          <div className="max-w-4xl mx-auto space-y-8">
            {isAdmin && <AdminAttendance users={users} onRecord={(uid, type) => {
               const newAtt: Attendance = { id: `att-adm-${Date.now()}`, userId: uid, date: new Date().toISOString().split('T')[0], clockIn: new Date().toISOString(), latIn: 0, lngIn: 0, isOutsidePerimeter: false, status: 'present' };
               setAttendances(prev => [newAtt, ...prev]);
            }} />}
            <AttendanceClock user={user} branch={currentBranch} onRecord={handleAttendanceRecord} activeAttendance={activeAttendance} />
          </div>
          
          <div className="border-t border-slate-200 pt-12">
            <h3 className="text-xl font-black text-slate-900 uppercase tracking-tight mb-6">Explorador de Asistencia</h3>
            <AttendanceHistory attendances={attendances} users={users} currentUser={user} />
          </div>
        </div>
      )}

      {activeTab === 'users' && (
        <>
          <UsersTable 
            users={users} 
            onEdit={(u) => setEditingUser(u)} 
            onDelete={(id) => {
              if (confirm('¿Estás seguro de eliminar este usuario?')) {
                const updated = users.filter(u => u.id !== id);
                authService.saveUsers(updated);
                setUsers(updated);
              }
            }} 
            onApprove={(id) => {
              const updated = users.map(u => u.id === id ? { ...u, status: 'active' as const } : u);
              authService.saveUsers(updated);
              setUsers(updated);
            }} 
            onToggleStatus={(id) => {
              const updated = users.map(u => u.id === id ? { ...u, status: u.status === 'active' ? 'inactive' as any : 'active' as any } : u);
              authService.saveUsers(updated);
              setUsers(updated);
            }} 
          />
          {editingUser && (
            <UserEditModal 
              user={editingUser} 
              branches={MOCK_BRANCHES} 
              onClose={() => setEditingUser(null)} 
              onSave={handleUpdateUser} 
            />
          )}
        </>
      )}
      
      {activeTab === 'shifts' && <ShiftPlanner />}
      
      {activeTab === 'payroll' && <PayrollManager users={users} attendances={attendances} />}
      
      {activeTab === 'credentials' && (
        <div className="space-y-8 animate-in fade-in duration-500">
          <div className="flex flex-col xl:flex-row gap-8">
            {/* Panel de Control de Diseño */}
            <div className="w-full xl:w-96 space-y-6">
              <div className="bg-white p-6 rounded-[2rem] border border-slate-200 shadow-sm space-y-6">
                
                {isAdmin && (
                  <div className="space-y-2 border-b border-slate-100 pb-4">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                      <UserIcon className="w-3 h-3" /> Seleccionar Colaborador
                    </label>
                    <select 
                      value={credSelectedUserId}
                      onChange={(e) => handleCredUserChange(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 p-3 rounded-2xl text-xs font-bold outline-none focus:ring-2 focus:ring-indigo-500"
                    >
                      {users.map(u => <option key={u.id} value={u.id}>{u.firstName} {u.lastName}</option>)}
                    </select>
                  </div>
                )}

                <div className="space-y-6">
                  {/* Pestañas de Editor */}
                  <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 rounded-2xl">
                    <button className="py-2 text-[10px] font-black uppercase rounded-xl bg-white text-indigo-600 shadow-sm">Estilo</button>
                    <button className="py-2 text-[10px] font-black uppercase text-slate-400">Objetos</button>
                  </div>

                  {/* Orientación y Estructura */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Orientación</label>
                      <div className="flex bg-slate-50 p-1 rounded-xl">
                        <button onClick={() => setCredConfig({...credConfig, orientation: 'vertical'})} className={`flex-1 py-1.5 text-[9px] font-bold rounded-lg ${credConfig.orientation === 'vertical' ? 'bg-white shadow-sm text-indigo-600' : 'text-slate-400'}`}>VERT</button>
                        <button onClick={() => setCredConfig({...credConfig, orientation: 'horizontal'})} className={`flex-1 py-1.5 text-[9px] font-bold rounded-lg ${credConfig.orientation === 'horizontal' ? 'bg-white shadow-sm text-indigo-600' : 'text-slate-400'}`}>HORIZ</button>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Doble Cara</label>
                      <button 
                        onClick={() => setCredConfig({...credConfig, isDoubleSided: !credConfig.isDoubleSided})}
                        className={`w-full py-2.5 rounded-xl text-[10px] font-bold uppercase ${credConfig.isDoubleSided ? 'bg-indigo-50 text-indigo-600 border border-indigo-200' : 'bg-slate-50 text-slate-400 border border-slate-100'}`}
                      >
                        {credConfig.isDoubleSided ? 'Activa' : 'Desactivada'}
                      </button>
                    </div>
                  </div>

                  {/* Colores */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Header</label>
                      <div className="flex gap-1">
                        {['#4f46e5', '#0f172a', '#10b981', '#ef4444'].map(c => (
                          <button key={c} onClick={() => setCredConfig({...credConfig, primaryColor: c})} className={`w-6 h-6 rounded-full border-2 ${credConfig.primaryColor === c ? 'border-indigo-600' : 'border-transparent'}`} style={{ backgroundColor: c }} />
                        ))}
                      </div>
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Texto</label>
                      <input type="color" value={credConfig.fontColor} onChange={(e) => setCredConfig({...credConfig, fontColor: e.target.value})} className="w-full h-8 rounded-lg cursor-pointer bg-transparent border-none" />
                    </div>
                  </div>

                  {/* Sliders de Tamaño y Posición */}
                  <div className="space-y-4 pt-4 border-t border-slate-100">
                    <DesignerSlider label="Tamaño Texto" icon={<Type className="w-3 h-3" />} value={credConfig.fontSize} min={12} max={36} onChange={(v) => setCredConfig({...credConfig, fontSize: v})} />
                    <DesignerSlider label="Tamaño Foto" icon={<Maximize className="w-3 h-3" />} value={credConfig.avatarSize} min={40} max={180} onChange={(v) => setCredConfig({...credConfig, avatarSize: v})} />
                    <DesignerSlider label="Tamaño QR" icon={<RefreshCw className="w-3 h-3" />} value={credConfig.qrSize} min={30} max={120} onChange={(v) => setCredConfig({...credConfig, qrSize: v})} />
                    <DesignerSlider label="Posición Foto (Y)" icon={<Move className="w-3 h-3" />} value={credConfig.avatarPosY} min={-100} max={100} onChange={(v) => setCredConfig({...credConfig, avatarPosY: v})} />
                    <DesignerSlider label="Posición QR (X)" icon={<Move className="w-3 h-3" />} value={credConfig.qrPosX} min={10} max={200} onChange={(v) => setCredConfig({...credConfig, qrPosX: v})} />
                  </div>

                  {/* Visibilidad de Campos */}
                  <div className="grid grid-cols-2 gap-2 pt-4 border-t border-slate-100">
                    <FieldToggle label="Depto" active={credConfig.showDepartment} onClick={() => setCredConfig({...credConfig, showDepartment: !credConfig.showDepartment})} />
                    <FieldToggle label="Sede" active={credConfig.showBranch} onClick={() => setCredConfig({...credConfig, showBranch: !credConfig.showBranch})} />
                    <FieldToggle label="DNI" active={credConfig.showDni} onClick={() => setCredConfig({...credConfig, showDni: !credConfig.showDni})} />
                    <FieldToggle label="Fechas" active={credConfig.showDates} onClick={() => setCredConfig({...credConfig, showDates: !credConfig.showDates})} />
                  </div>
                </div>

                <div className="pt-6 grid grid-cols-2 gap-3">
                   <button 
                    onClick={saveCredentialDesign}
                    className="flex-1 bg-indigo-600 text-white py-4 rounded-2xl font-black uppercase text-[10px] tracking-widest flex items-center justify-center gap-2 hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-100"
                   >
                     <Save className="w-4 h-4" /> Guardar
                   </button>
                   <button className="flex-1 bg-slate-900 text-white py-4 rounded-2xl font-black uppercase text-[10px] tracking-widest flex items-center justify-center gap-2 hover:bg-slate-800 transition-all">
                     <Download className="w-4 h-4" /> PDF
                   </button>
                </div>
              </div>
            </div>

            {/* Espacio de Trabajo / Preview */}
            <div className="flex-1 space-y-4">
              <div className="flex items-center justify-between px-4">
                <div className="flex items-center gap-2">
                  <div className="p-2 bg-indigo-100 text-indigo-600 rounded-xl"><Eye className="w-5 h-5" /></div>
                  <h3 className="font-black text-slate-800 uppercase text-sm tracking-tight">Mesa de Diseño</h3>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-bold text-slate-400 uppercase bg-white px-3 py-1 rounded-full border border-slate-100">Escala 1:1</span>
                </div>
              </div>
              <div className="flex-1 bg-slate-200/40 rounded-[3rem] p-12 flex items-center justify-center border-2 border-dashed border-slate-300 min-h-[600px] transition-all overflow-hidden relative">
                 <div className="absolute inset-0 opacity-5 pointer-events-none" style={{ backgroundImage: 'radial-gradient(#4f46e5 1px, transparent 0)', backgroundSize: '24px 24px' }}></div>
                 <CredentialCard user={credUser} branch={currentBranch} config={credConfig} />
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'audit' && (
         <div className="space-y-12">
            <div className="bg-white rounded-[2.5rem] shadow-sm border border-slate-200 overflow-hidden">
               <div className="p-10 border-b border-slate-100"><h3 className="text-xl font-black text-slate-900 uppercase tracking-tight">Centro de Notificaciones</h3></div>
               <NotificationCenter />
            </div>
            
            <div className="bg-white rounded-[2.5rem] shadow-sm border border-slate-200 overflow-hidden">
               <div className="p-10 border-b border-slate-100"><h3 className="text-xl font-black text-slate-900 uppercase tracking-tight">Logs de Acceso</h3></div>
               <div className="overflow-x-auto">
                 <table className="w-full text-left text-xs">
                   <thead className="bg-slate-50"><tr><th className="px-10 py-5 font-black uppercase tracking-widest text-slate-400">Usuario</th><th className="px-10 py-5 font-black uppercase tracking-widest text-slate-400">Resultado</th><th className="px-10 py-5 font-black uppercase tracking-widest text-slate-400">Fecha y Hora</th></tr></thead>
                   <tbody className="divide-y divide-slate-100">{authService.getAccessLogs().map(l => <tr key={l.id} className="hover:bg-slate-50 transition-colors"><td className="px-10 py-5 font-bold text-slate-900">{l.email}</td><td className="px-10 py-5"><span className={`px-2 py-1 rounded-md font-bold uppercase ${l.result === 'SUCCESS' ? 'text-emerald-600 bg-emerald-50' : 'text-rose-600 bg-rose-50'}`}>{l.result}</span></td><td className="px-10 py-5 font-mono text-slate-500">{new Date(l.timestamp).toLocaleString()}</td></tr>)}</tbody>
                 </table>
               </div>
            </div>
         </div>
      )}

      {activeTab === 'branches' && (
        <div className="bg-white rounded-[2.5rem] p-10 border border-slate-200">
          <h3 className="text-xl font-black text-slate-900 uppercase tracking-tight mb-6">Sedes y Sucursales</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {MOCK_BRANCHES.map(b => (
              <div key={b.id} className="p-8 border border-slate-100 rounded-3xl bg-slate-50 flex items-center justify-between">
                <div>
                  <p className="font-black text-slate-900 uppercase tracking-tight">{b.name}</p>
                  <p className="text-xs text-slate-500 font-medium">{b.address}</p>
                </div>
                <div className="p-3 bg-white rounded-2xl shadow-sm"><Settings2 className="w-5 h-5 text-indigo-600" /></div>
              </div>
            ))}
          </div>
        </div>
      )}
    </Layout>
  );
};

const DesignerSlider = ({ label, icon, value, min, max, onChange }: any) => (
  <div className="space-y-1">
    <div className="flex items-center justify-between mb-1">
      <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-1">
        {icon} {label}
      </span>
      <span className="text-[9px] font-black text-indigo-600 bg-indigo-50 px-1.5 rounded">{value}px</span>
    </div>
    <input 
      type="range" min={min} max={max} value={value} 
      onChange={(e) => onChange(parseInt(e.target.value))}
      className="w-full h-1 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-indigo-600"
    />
  </div>
);

const FieldToggle = ({ label, active, onClick }: any) => (
  <button 
    onClick={onClick}
    className={`py-2 rounded-xl text-[9px] font-bold uppercase border transition-all ${
      active ? 'bg-indigo-600 text-white border-indigo-700 shadow-sm' : 'bg-white text-slate-400 border-slate-100'
    }`}
  >
    {label}
  </button>
);

export default App;
