
import { User, Role, AccessLog } from '../types';
import { MOCK_USERS } from './mockData';

class AuthService {
  private STORAGE_KEY = 'GIM_USERS_DB';
  private LOGS_KEY = 'GIM_ACCESS_LOGS';

  constructor() {
    this.initDB();
  }

  private initDB() {
    if (!localStorage.getItem(this.STORAGE_KEY)) {
      // Usuario Maestro solicitado: admin@admin.cl / admin
      const adminUser: User = {
        id: 'u-root',
        firstName: 'Administrador',
        lastName: 'Maestro',
        email: 'admin@admin.cl',
        password_hash: '8c6976e5b5410415bde908bd4dee15dfb167a9c873fc4bb8a81f6f2ab448a918', // SHA-256 for 'admin'
        password_texto_plano: 'admin',
        role: Role.ADMIN,
        branchId: 'b1',
        dni: '1-9',
        department: 'Sistemas',
        hiringDate: '2024-01-01',
        status: 'active'
      };

      const usersWithPass = [adminUser, ...MOCK_USERS.map(u => ({
        ...u,
        password_texto_plano: 'Gim2024!',
        password_hash: '5e884898da28047151d0e56f8dc6292773603d0d6aabbdd62a11ef721d1542d8', // SHA-256 for 'password'
        status: 'active' as const
      }))];
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(usersWithPass));
    }
  }

  async hashPassword(password: string): Promise<string> {
    const encoder = new TextEncoder();
    const data = encoder.encode(password);
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  }

  getUsers(): User[] {
    return JSON.parse(localStorage.getItem(this.STORAGE_KEY) || '[]');
  }

  saveUsers(users: User[]) {
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(users));
  }

  getAccessLogs(): AccessLog[] {
    return JSON.parse(localStorage.getItem(this.LOGS_KEY) || '[]');
  }

  private addAccessLog(log: Omit<AccessLog, 'id'>) {
    const logs = this.getAccessLogs();
    const newLog = { ...log, id: `log-${Date.now()}` };
    logs.unshift(newLog);
    localStorage.setItem(this.LOGS_KEY, JSON.stringify(logs.slice(0, 100)));
  }

  async login(email: string, pass: string): Promise<User | null> {
    const users = this.getUsers();
    const hash = await this.hashPassword(pass);
    const user = users.find(u => u.email === email && u.password_hash === hash);

    this.addAccessLog({
      userId: user?.id || 'unknown',
      email: email,
      timestamp: new Date().toISOString(),
      ip: '127.0.0.1',
      result: user ? 'SUCCESS' : 'FAILURE',
      browser: navigator.userAgent
    });

    return user || null;
  }

  // Updated signature to correctly reflect that password_texto_plano and hiringDate are handled internally
  async register(userData: Omit<User, 'id' | 'password_hash' | 'status' | 'password_texto_plano' | 'hiringDate'>, pass: string): Promise<User> {
    const users = this.getUsers();
    const hash = await this.hashPassword(pass);
    
    const newUser: User = {
      ...userData,
      id: `u-${Date.now()}`,
      password_hash: hash,
      password_texto_plano: pass,
      status: 'pending' as const,
      hiringDate: new Date().toISOString().split('T')[0]
    };

    users.push(newUser);
    this.saveUsers(users);
    return newUser;
  }
}

export const authService = new AuthService();
