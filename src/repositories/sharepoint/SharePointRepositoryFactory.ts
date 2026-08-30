import type { RepositoryFactory } from "@/repositories/interfaces/RepositoryFactory";
import { SharePointApprovalRepository } from "@/repositories/sharepoint/SharePointApprovalRepository";
import { SharePointConfigurationRepository } from "@/repositories/sharepoint/SharePointConfigurationRepository";
import { SharePointDocumentRepository } from "@/repositories/sharepoint/SharePointDocumentRepository";
import { SharePointOnboardingRepository } from "@/repositories/sharepoint/SharePointOnboardingRepository";
import { SharePointPolicyRepository } from "@/repositories/sharepoint/SharePointPolicyRepository";
import { SharePointTrainingRepository } from "@/repositories/sharepoint/SharePointTrainingRepository";

export class SharePointRepositoryFactory implements RepositoryFactory {
  private notImplemented(): never {
    throw new Error("This SharePoint repository method is not implemented yet.");
  }

  onboarding = new SharePointOnboardingRepository();
  documents = new SharePointDocumentRepository();
  employees = { getNextEmployeeId: async () => this.notImplemented() };
  clients = { getNextClientId: async () => this.notImplemented() };
  policies = new SharePointPolicyRepository();
  training = new SharePointTrainingRepository();
  approvals = new SharePointApprovalRepository();
  audit = { record: async () => this.notImplemented() };
  notifications = { listForUser: async () => this.notImplemented() };
  configuration = new SharePointConfigurationRepository();
}
