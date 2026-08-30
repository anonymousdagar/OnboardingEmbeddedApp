import type { EntityType } from "@/types/workflow";

export type OnboardingStatus = string;

export type OnboardingRequest = {
  onboardingId: string;
  entityType: EntityType;
  status: OnboardingStatus;
  ownerExternalUserId: string;
  ownerEmail: string;
  submittedDate?: string;
  lastUpdated: string;
  department?: string;
  services?: string[];
  profileData: Record<string, unknown>;
  assignedReviewerEmail?: string;
};

export type DashboardMetrics = {
  pendingEmployees: number;
  pendingClients: number;
  policyPending: number;
  trainingPending: number;
  readyForFinalApproval: number;
  employeesOnboardedThisMonth: number;
  clientsOnboardedThisMonth: number;
};

export type InformationRequest = {
  requestId: string;
  onboardingId: string;
  message: string;
  requestedDocumentType?: string;
  status: "Open" | "Responded" | "Closed";
  createdDate: string;
};

export type ApplicantNotification = {
  notificationId: string;
  onboardingId: string;
  title: string;
  message: string;
  status: "Unread" | "Read";
  createdDate: string;
};

export type OnboardingChecklistItem = {
  label: string;
  completed: boolean;
};
