import type { ApplicantNotification, DashboardMetrics, InformationRequest, OnboardingChecklistItem, OnboardingRequest } from "@/types/onboarding";

export interface OnboardingRepository {
  listRecent(): Promise<OnboardingRequest[]>;
  listByEntityType(entityType: "Employee" | "Client"): Promise<OnboardingRequest[]>;
  findById(onboardingId: string): Promise<OnboardingRequest | null>;
  findByOwnerExternalUserId(ownerExternalUserId: string): Promise<OnboardingRequest[]>;
  getDashboardMetrics(): Promise<DashboardMetrics>;
  listInformationRequests(onboardingId: string): Promise<InformationRequest[]>;
  listApplicantNotifications(onboardingId: string): Promise<ApplicantNotification[]>;
  listChecklist(onboardingId: string): Promise<OnboardingChecklistItem[]>;
}
