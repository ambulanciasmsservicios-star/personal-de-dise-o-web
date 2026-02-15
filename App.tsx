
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
import BranchModal from './components/BranchModal';
import ShiftPlanner from './components/ShiftPlanner';
import ShiftCalendar from './components/ShiftCalendar';
import PayrollV2 from './components/PayrollV2';
import HoursControl from './components/HoursControl';
import ExtraShiftPlanner from './components/ExtraShiftPlanner';
import RequestsCenter from './components/RequestsCenter';
import AdminAttendance from './components/AdminAttendance';
import Login from './pages/Login';
import Register from './pages/Register';
import { 
  Loader2, Settings2, Download, Palette, Layout as LayoutIcon, Eye, 
  User as UserIcon, Type, Move, Maximize, Sliders, Save, RefreshCw, Layers, Box, Columns, Square, Plus, Trash2, Edit3, MapPin, Search,
  Navigation
} from 'lucide-react';

const STORAGE_BRANCHES = 'GIM_BRANCHES_DB';
const STORAGE_ATTENDANCE = 'GIM_ATTENDANCE_DB';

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
  headerHeight: 96,
  
  avatarSize: 100,
  avatarPosX: 110,
  avatarPosY: 50,
  qrSize: 60,
  qrPosX: 230,
  qrPosY: 410,

  namePosX: 30,
  namePosY: 170,
  nameSize: 22,
  rolePosX: 30,
  rolePosY: 210,
  roleSize: 10,
  fieldsPosX: 30,
  fieldsPosY: 260,
  fieldsSize: 12,

  backPrimaryColor: '#0f172a',
  backFontColor: '#ffffff',
  
  backShowAvatar: false,
  backShowQr: true,
  backShowName: true,
  backShowRole: true,
  backShowFields: true,
  backShowDisclaimer: true,
  backShowSignature: true,

  backAvatarSize: 80,
  backAvatarPosX: 120,
  backAvatarPosY: 30,
  backQrSize: 60,
  backQrPosX: 230,
  backQrPosY: 410,

  backNamePosX: 32,
  backNamePosY: 40,
  backNameSize: 16,
  backRolePosX: 32,
  backRolePosY: 70,
  backRoleSize: 9,
  backFieldsPosX: 32,
  backFieldsPosY: 100,
  backFieldsSize: 9,

  backDisclaimerText: 'ESTA CREDENCIAL ES PERSONAL E INTRANSFERIBLE. SU USO ESTÁ SUJETO A LOS REGLAMENTOS DE SEGURIDAD. EN CASO DE EXTRAVÍO CONTACTAR A SOPORTE@GIM.COM',
  backDisclaimerSize: 9,
  backDisclaimerPosX: 32,
  backDisclaimerPosY: 150,
  backSignaturePosX: 32,
  backSignaturePosY: 250,
  backSignatureSize: 50,
};

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [view, setView] = useState<'login' | 'register' | 'app'>('login');
  const [activeTab, setActiveTab] = useState('dashboard');
  const [users, setUsers] = useState<User[]>([]);
  const [branches, setBranches] = useState<Branch[]>([]);
  const [attendances, setAttendances] = useState<Attendance[]>([]);
  const [isInitializing, setIsInitializing] = useState(true);
  
  const [credSelectedUserId, setCredSelectedUserId] = useState<string>('');
  const [credConfig, setCredConfig] = useState<CredentialConfig>(DEFAULT_CRED_CONFIG);
  const [designerTab, setDesignerTab] = useState<'front' | 'back' | 'settings'>('front');
  const [editingUser, setEditingUser] = useState<User | null>(null);
  
  const [isBranchModalOpen, setIsBranchModalOpen] = useState(false);
  const [editingBranch, setEditingBranch] = useState<Branch | null>(null);
  const [branchSearch, setBranchSearch] = useState('');

  const loadData = () => {
    const loadedUsers = authService.getUsers();
    setUsers(loadedUsers);

    const savedBranches = localStorage.getItem(STORAGE_BRANCHES);
    if (savedBranches) setBranches(JSON.parse(savedBranches));
    else {
      setBranches(MOCK_BRANCHES);
      localStorage.setItem(STORAGE_BRANCHES, JSON.stringify(MOCK_BRANCHES));
    }

    const savedAtts = localStorage.getItem(STORAGE_ATTENDANCE);
    if (savedAtts) setAttendances(JSON.parse(savedAtts));
    else {
      setAttendances(MOCK_ATTENDANCE);
      localStorage.setItem(STORAGE_ATTENDANCE, JSON.stringify(MOCK_ATTENDANCE));
    }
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
  };

  const handleLogout = () => {
    localStorage.removeItem('GIM_SESSION');
    setUser(null);
    setView('login');
  };

  const handleUpdateUser = (updatedUser: User) => {
    const updatedList = users.map(u => u.id === updatedUser.id ? updatedUser : u);
    authService.saveUsers(updatedList);
    setUsers(updatedList);
    setEditingUser(null);
  };

  const saveCredentialDesign = () => {
    const targetUser = users.find(u => u.id === credSelectedUserId);
    if (targetUser) {
      const updatedUser = { ...targetUser, credentialConfig: credConfig };
      handleUpdateUser(updatedUser);
      alert('Diseño de credencial guardado profesionalmente.');
    }
  };

  const handleCredUserChange = (userId: string) => {
    setCredSelectedUserId(userId);
    const target = users.find(u => u.id === userId);
    if (target) {
      setCredConfig(target.credentialConfig || DEFAULT_CRED_CONFIG);
    }
  };

  const handleSaveBranch = (branchData: Branch) => {
    let updatedBranches;
    if (branchData.id) {
      updatedBranches = branches.map(b => b.id === branchData.id ? branchData : b);
    } else {
      const newBranch = { ...branchData, id: `br-${Date.now()}` };
      updatedBranches = [newBranch, ...branches];
    }
    setBranches(updatedBranches);
    localStorage.setItem(STORAGE_BRANCHES, JSON.stringify(updatedBranches));
    setIsBranchModalOpen(false);
    setEditingBranch(null);
  };

  if (isInitializing) return <div className="h-screen w-screen flex items-center justify-center bg-slate-900"><Loader2 className="w-10 h-10 animate-spin text-indigo-400" /></div>;
  if (view === 'login') return <Login onLoginSuccess={handleLoginSuccess} onGoToRegister={() => setView('register')} />;
  if (view === 'register') return <Register onGoToLogin={() => setView('login')} />;
  if (!user) return null;

  const isAdmin = user.role === Role.ADMIN || user.role === Role.SUPERVISOR;
  const currentBranch = branches.find(b => b.id === (user.branchId || 'b1')) || branches[0] || MOCK_BRANCHES[0];
  const credUser = users.find(u => u.id === credSelectedUserId) || user;

  return (
    <Layout user={user} activeTab={activeTab} setActiveTab={setActiveTab} onLogout={handleLogout}>
      {activeTab === 'dashboard' && <Dashboard user={user} stats={{ totalEmployees: users.length, activeBranches: branches.length, pendingRequests: 4, todayAttendance: attendances.length }} />}
      
      {activeTab === 'calendar' && <ShiftCalendar currentUser={user} />}

      {activeTab === 'attendance' && (
        <div className="space-y-12 pb-20">
          <div className="max-w-4xl mx-auto space-y-8">
            <AttendanceClock 
              user={user} 
              branch={currentBranch} 
              onRecord={(type, data) => {
                const newAtt = { ...data, id: `att-${Date.now()}`, userId: user.id } as Attendance;
                const updated = [newAtt, ...attendances];
                setAttendances(updated);
                localStorage.setItem(STORAGE_ATTENDANCE, JSON.stringify(updated));
              }} 
              activeAttendance={attendances.find(a => a.userId === user.id && !a.clockOut) || null} 
            />
          </div>
          <AttendanceHistory attendances={attendances} users={users} currentUser={user} />
        </div>
      )}

      {activeTab === 'extra_shifts' && <ExtraShiftPlanner />}
      
      {activeTab === 'hours_control' && <HoursControl />}

      {activeTab === 'payroll_v2' && <PayrollV2 />}

      {activeTab === 'users' && (
        <>
          <UsersTable users={users} onEdit={(u) => setEditingUser(u)} onDelete={() => {}} onApprove={() => {}} onToggleStatus={() => {}} />
          {editingUser && <UserEditModal user={editingUser} branches={branches} onClose={() => setEditingUser(null)} onSave={handleUpdateUser} />}
        </>
      )}
      
      {activeTab === 'shifts' && <ShiftPlanner />}
      
      {activeTab === 'branches' && (
        <div className="space-y-8 animate-in fade-in duration-500">
          <div className="bg-white rounded-[2.5rem] p-10 border border-slate-200 shadow-sm space-y-8">
            <div className="flex items-center justify-between">
              <h3 className="text-2xl font-black text-slate-900 uppercase">Sedes y Sucursales</h3>
              {isAdmin && (
                <button onClick={() => { setEditingBranch(null); setIsBranchModalOpen(true); }} className="bg-indigo-600 text-white px-6 py-2.5 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-indigo-700 shadow-lg shadow-indigo-100 transition-all">
                   <Plus className="w-4 h-4" /> Nueva Sede
                </button>
              )}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {branches.map(b => (
                <div key={b.id} className="p-8 border border-slate-100 rounded-[2.5rem] bg-slate-50 hover:bg-white transition-all shadow-sm relative group">
                  <MapPin className="w-8 h-8 text-indigo-600 mb-4" />
                  <h4 className="font-black text-slate-900 uppercase tracking-tight text-lg">{b.name}</h4>
                  <p className="text-xs text-slate-400 font-medium mb-6 truncate">{b.address}</p>
                  <div className="bg-white p-3 rounded-2xl border border-slate-100 flex justify-between">
                     <span className="text-[10px] font-black text-slate-400 uppercase">Radio</span>
                     <span className="text-xs font-black text-indigo-600">{b.radius}m</span>
                  </div>
                  {isAdmin && (
                    <div className="absolute top-6 right-6 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button onClick={() => { setEditingBranch(b); setIsBranchModalOpen(true); }} className="p-2 bg-white text-indigo-600 rounded-xl shadow-sm border border-slate-100"><Edit3 className="w-4 h-4" /></button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
          {isBranchModalOpen && <BranchModal branch={editingBranch} onClose={() => { setIsBranchModalOpen(false); setEditingBranch(null); }} onSave={handleSaveBranch} />}
        </div>
      )}

      {activeTab === 'credentials' && (
        <div className="space-y-8 animate-in fade-in duration-500 pb-20">
          <div className="flex flex-col xl:flex-row gap-8">
            <div className="w-full xl:w-[420px] space-y-6">
              <div className="bg-white p-6 rounded-[2.5rem] border border-slate-200 shadow-sm space-y-6">
                {isAdmin && (
                  <div className="space-y-2 border-b border-slate-100 pb-4">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                      <UserIcon className="w-3 h-3" /> Colaborador en Edición
                    </label>
                    <select 
                      value={credSelectedUserId}
                      onChange={(e) => handleCredUserChange(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 p-3 rounded-2xl text-xs font-bold outline-none"
                    >
                      {users.map(u => <option key={u.id} value={u.id}>{u.firstName} {u.lastName}</option>)}
                    </select>
                  </div>
                )}
                <div className="space-y-6">
                  <div className="grid grid-cols-3 gap-2 p-1 bg-slate-100 rounded-2xl">
                    <button onClick={() => setDesignerTab('front')} className={`py-2 text-[9px] font-black uppercase rounded-xl transition-all ${designerTab === 'front' ? 'bg-white shadow-sm text-indigo-600' : 'text-slate-400'}`}>Frontal</button>
                    <button onClick={() => setDesignerTab('back')} className={`py-2 text-[9px] font-black uppercase rounded-xl transition-all ${designerTab === 'back' ? 'bg-white shadow-sm text-indigo-600' : 'text-slate-400'}`}>Trasera</button>
                    <button onClick={() => setDesignerTab('settings')} className={`py-2 text-[9px] font-black uppercase rounded-xl transition-all ${designerTab === 'settings' ? 'bg-white shadow-sm text-indigo-600' : 'text-slate-400'}`}>Layout</button>
                  </div>
                  {designerTab === 'front' && (
                    <div className="space-y-4 max-h-[400px] overflow-y-auto custom-scrollbar px-1">
                      <DesignerSlider label="Pos. Nombre (X)" value={credConfig.namePosX} min={0} max={300} onChange={(v) => setCredConfig({...credConfig, namePosX: v})} />
                      <DesignerSlider label="Pos. Nombre (Y)" value={credConfig.namePosY} min={0} max={500} onChange={(v) => setCredConfig({...credConfig, namePosY: v})} />
                      <DesignerSlider label="Tamaño Foto" value={credConfig.avatarSize} min={40} max={180} onChange={(v) => setCredConfig({...credConfig, avatarSize: v})} />
                    </div>
                  )}
                </div>
                <button onClick={saveCredentialDesign} className="w-full bg-indigo-600 text-white py-4 rounded-2xl font-black uppercase text-[10px] tracking-widest hover:bg-indigo-700 shadow-xl shadow-indigo-100 transition-all flex items-center justify-center gap-2">
                  <Save className="w-5 h-5" /> Guardar Perfil Credencial
                </button>
              </div>
            </div>
            <div className="flex-1 bg-slate-300/20 rounded-[4rem] p-12 flex items-center justify-center border-2 border-dashed border-slate-400/30 min-h-[600px] relative overflow-hidden">
               <div className="absolute inset-0 opacity-5 pointer-events-none" style={{ backgroundImage: 'radial-gradient(#4f46e5 1px, transparent 0)', backgroundSize: '24px 24px' }}></div>
               <CredentialCard user={credUser} branch={currentBranch} config={credConfig} />
            </div>
          </div>
        </div>
      )}

      {activeTab === 'audit' && <NotificationCenter />}
    </Layout>
  );
};

const DesignerSlider = ({ label, value, min, max, onChange }: any) => (
  <div className="space-y-1">
    <div className="flex items-center justify-between">
      <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">{label}</span>
      <span className="text-[10px] font-black text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded">{value}px</span>
    </div>
    <input type="range" min={min} max={max} value={value} onChange={(e) => onChange(parseInt(e.target.value))} className="w-full h-1 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-indigo-600" />
  </div>
);

export default App;
