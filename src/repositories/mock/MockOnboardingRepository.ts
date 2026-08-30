import type { ApplicantNotification, DashboardMetrics, InformationRequest, OnboardingChecklistItem, OnboardingRequest } from "@/types/onboarding";
import type { OnboardingRepository } from "@/repositories/interfaces/OnboardingRepository";
import { mockApplicantNotifications, mockChecklist, mockInformationRequests, mockOnboardingRequests } from "@/repositories/mock/data";

export class MockOnboardingRepository implements OnboardingRepository {
  async listRecent(): Promise<OnboardingRequest[]> {
    return mockOnboardingRequests;
  }

  async listByEntityType(entityType: "Employee" | "Client"): Promise<OnboardingRequest[]> {
    return mockOnboardingRequests.filter((request) => request.entityType === entityType);
  }

  async findById(onboardingId: string): Promise<OnboardingRequest | null> {
    return mockOnboardingRequests.find((request) => request.onboardingId === onboardingId) ?? null;
  }

  async findByOwnerExternalUserId(ownerExternalUserId: string): Promise<OnboardingRequest[]> {
    return mockOnboardingRequests.filter((request) => request.ownerExternalUserId === ownerExternalUserId);
  }

  async getDashboardMetrics(): Promise<DashboardMetrics> {
    return {
      pendingEmployees: mockOnboardingRequests.filter((request) => request.entityType === "Employee" && request.status !== "COMPLETED").length,
      pendingClients: mockOnboardingRequests.filter((request) => request.entityType === "Client" && request.status !== "ACTIVE").length,
      policyPending: mockOnboardingRequests.filter((request) => request.status === "POLICY_PENDING").length,
      trainingPending: mockOnboardingRequests.filter((request) => request.status === "TRAINING_PENDING").length,
      readyForFinalApproval: mockOnboardingRequests.filter((request) => request.status === "READY_FOR_FINAL_APPROVAL").length,
      employeesOnboardedThisMonth: 0,
      clientsOnboardedThisMonth: 0
    };
  }

  async listInformationRequests(onboardingId: string): Promise<InformationRequest[]> {
    return mockInformationRequests.filter((request) => request.onboardingId === onboardingId);
  }

  async listApplicantNotifications(onboardingId: string): Promise<ApplicantNotification[]> {
    return mockApplicantNotifications.filter((notification) => notification.onboardingId === onboardingId);
  }

  async listChecklist(onboardingId: string): Promise<OnboardingChecklistItem[]> {
    return mockChecklist[onboardingId] ?? [];
  }
}
