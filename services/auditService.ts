
import { AuditLog } from '../types';

class AuditService {
  private logs: AuditLog[] = [];

  log(executorId: string, action: string, details: string) {
    const newLog: AuditLog = {
      id: `log-${Date.now()}`,
      executorId,
      timestamp: new Date().toISOString(),
      action,
      details,
    };
    this.logs.unshift(newLog);
    console.log('[Audit]:', newLog);
  }

  getLogs(): AuditLog[] {
    return this.logs;
  }
}

export const auditService = new AuditService();
