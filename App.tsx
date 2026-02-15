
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
import CredentialDesigner from './components/CredentialDesigner';
import UsersTable from './components/UsersTable';
import UserEditModal from './components/UserEditModal';
import BranchModal from './components/BranchModal';
import BranchManager from './components/BranchManager';
import ShiftPlanner from './components/ShiftPlanner';
import ShiftCalendar from './components/ShiftCalendar';
import PayrollV2 from './components/PayrollV2';
import HoursControl from './components/HoursControl';
import ExtraShiftPlanner from './components/ExtraShiftPlanner';
import DelayControl from './components/DelayControl';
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
const STORAGE_CRED_CONFIG = 'GIM_CREDENTIAL_CONFIG';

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
  
  const [credConfig, setCredConfig] = useState<CredentialConfig>(DEFAULT_CRED_CONFIG);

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

    const savedCred = localStorage.getItem(STORAGE_CRED_CONFIG);
    if (savedCred) setCredConfig(JSON.parse(savedCred));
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

  const handleRecordAttendance = (type: 'in' | 'out', data: Partial<Attendance>) => {
    const newAtt = { ...data, id: `att-${Date.now()}`, userId: user!.id } as Attendance;
    const updated = [newAtt, ...attendances];
    setAttendances(updated);
    localStorage.setItem(STORAGE_ATTENDANCE, JSON.stringify(updated));
  };

  // Función para registro manual administrativo
  const handleRecordManual = (data: Partial<Attendance>) => {
    const newAtt = { ...data, id: `att-man-${Date.now()}` } as Attendance;
    const updated = [newAtt, ...attendances];
    setAttendances(updated);
    localStorage.setItem(STORAGE_ATTENDANCE, JSON.stringify(updated));
    auditService.log(user?.id || 'sys', 'MANUAL_ATTENDANCE', `Registro manual para usuario ${data.userId}`);
  };

  // Función para eliminar asistencia
  const handleDeleteAttendance = (id: string) => {
    const updated = attendances.filter(a => a.id !== id);
    setAttendances(updated);
    localStorage.setItem(STORAGE_ATTENDANCE, JSON.stringify(updated));
    auditService.log(user?.id || 'sys', 'ATTENDANCE_DELETED', `Registro ${id} eliminado por administrador.`);
  };

  // Función para actualizar asistencia
  const handleUpdateAttendance = (updatedAtt: Attendance) => {
    const updated = attendances.map(a => a.id === updatedAtt.id ? updatedAtt : a);
    setAttendances(updated);
    localStorage.setItem(STORAGE_ATTENDANCE, JSON.stringify(updated));
    auditService.log(user?.id || 'sys', 'ATTENDANCE_UPDATED', `Registro ${updatedAtt.id} modificado por administrador.`);
  };

  const handleSaveBranch = (branch: Branch) => {
    const isNew = !branches.some(b => b.id === branch.id);
    let updated;
    if (isNew) {
      updated = [...branches, { ...branch, id: `b-${Date.now()}` }];
    } else {
      updated = branches.map(b => b.id === branch.id ? branch : b);
    }
    setBranches(updated);
    localStorage.setItem(STORAGE_BRANCHES, JSON.stringify(updated));
    auditService.log(user?.id || 'sys', isNew ? 'BRANCH_CREATED' : 'BRANCH_UPDATED', `Sede ${branch.name} procesada.`);
  };

  const handleDeleteBranch = (id: string) => {
    if (!confirm('¿Está seguro de eliminar esta sucursal?')) return;
    const updated = branches.filter(b => b.id !== id);
    setBranches(updated);
    localStorage.setItem(STORAGE_BRANCHES, JSON.stringify(updated));
  };

  const handleSaveCredConfig = (config: CredentialConfig) => {
    setCredConfig(config);
    localStorage.setItem(STORAGE_CRED_CONFIG, JSON.stringify(config));
  };

  if (isInitializing) return <div className="h-screen w-screen flex items-center justify-center bg-slate-900"><Loader2 className="w-10 h-10 animate-spin text-indigo-400" /></div>;
  if (view === 'login') return <Login onLoginSuccess={handleLoginSuccess} onGoToRegister={() => setView('register')} />;
  if (view === 'register') return <Register onGoToLogin={() => setView('login')} />;
  if (!user) return null;

  const currentBranch = branches.find(b => b.id === (user.branchId || 'b1')) || branches[0] || MOCK_BRANCHES[0];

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
              onRecord={handleRecordAttendance} 
              activeAttendance={attendances.find(a => a.userId === user.id && !a.clockOut) || null} 
            />
          </div>
          <AttendanceHistory 
            attendances={attendances} 
            users={users} 
            currentUser={user} 
            onDelete={handleDeleteAttendance}
            onUpdate={handleUpdateAttendance}
          />
        </div>
      )}
      {activeTab === 'admin_attendance' && (
        <div className="space-y-12 pb-20">
           <AdminAttendance users={users} adminUser={user} onRecordManual={handleRecordManual} />
        </div>
      )}
      {activeTab === 'extra_shifts' && <ExtraShiftPlanner />}
      {activeTab === 'delay_control' && <DelayControl />}
      {activeTab === 'hours_control' && <HoursControl />}
      {activeTab === 'payroll_v2' && <PayrollV2 />}
      {activeTab === 'users' && <UsersTable users={users} onEdit={() => {}} onDelete={() => {}} onApprove={() => {}} onToggleStatus={() => {}} />}
      {activeTab === 'shifts' && <ShiftPlanner />}
      {activeTab === 'branches' && <BranchManager branches={branches} onSave={handleSaveBranch} onDelete={handleDeleteBranch} />}
      {activeTab === 'audit' && <NotificationCenter />}
      {activeTab === 'credentials' && <CredentialDesigner users={users} branches={branches} config={credConfig} onConfigChange={handleSaveCredConfig} />}
    </Layout>
  );
};

export default App;
