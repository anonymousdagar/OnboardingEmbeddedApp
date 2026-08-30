export interface AuditRepository {
  record(action: string, entityType: string, entityId: string): Promise<void>;
}

