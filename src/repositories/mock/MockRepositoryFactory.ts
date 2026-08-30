import type { RepositoryFactory } from "@/repositories/interfaces/RepositoryFactory";
import { MockApprovalRepository } from "@/repositories/mock/MockApprovalRepository";
import { MockDocumentRepository } from "@/repositories/mock/MockDocumentRepository";
import { MockOnboardingRepository } from "@/repositories/mock/MockOnboardingRepository";
import { MockPolicyRepository } from "@/repositories/mock/MockPolicyRepository";
import { MockTrainingRepository } from "@/repositories/mock/MockTrainingRepository";

export class MockRepositoryFactory implements RepositoryFactory {
  onboarding = new MockOnboardingRepository();
  documents = new MockDocumentRepository();
  employees = { getNextEmployeeId: async () => "EMP00001" };
  clients = { getNextClientId: async () => "CLI00001" };
  policies = new MockPolicyRepository();
  training = new MockTrainingRepository();
  approvals = new MockApprovalRepository();
  audit = { record: async () => undefined };
  notifications = { listForUser: async () => [] };
  configuration = {
    listDepartments: async () => ["SharePoint", "Microsoft 365", "Power Platform", "Azure Integration", "HR", "Client Success"]
  };
}
