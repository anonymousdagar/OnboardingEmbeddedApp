import type { AuditRepository } from "@/repositories/interfaces/AuditRepository";
import type { ApprovalRepository } from "@/repositories/interfaces/ApprovalRepository";
import type { ClientRepository } from "@/repositories/interfaces/ClientRepository";
import type { ConfigurationRepository } from "@/repositories/interfaces/ConfigurationRepository";
import type { DocumentRepository } from "@/repositories/interfaces/DocumentRepository";
import type { EmployeeRepository } from "@/repositories/interfaces/EmployeeRepository";
import type { NotificationRepository } from "@/repositories/interfaces/NotificationRepository";
import type { OnboardingRepository } from "@/repositories/interfaces/OnboardingRepository";
import type { PolicyRepository } from "@/repositories/interfaces/PolicyRepository";
import type { TrainingRepository } from "@/repositories/interfaces/TrainingRepository";

export interface RepositoryFactory {
  onboarding: OnboardingRepository;
  documents: DocumentRepository;
  employees: EmployeeRepository;
  clients: ClientRepository;
  policies: PolicyRepository;
  training: TrainingRepository;
  approvals: ApprovalRepository;
  audit: AuditRepository;
  notifications: NotificationRepository;
  configuration: ConfigurationRepository;
}
