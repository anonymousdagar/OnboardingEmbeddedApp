import { appConfig } from "@/config/app";

export type SharePointConfig = {
  tenantId: string;
  clientId: string;
  clientSecret: string;
  hostname: string;
  siteId: string;
  siteUrl: string;
  lists: Record<string, string>;
  libraries: Record<string, string>;
};

export function getSharePointConfig(): SharePointConfig {
  const config: SharePointConfig = {
    tenantId: process.env.ENTRA_TENANT_ID ?? "",
    clientId: process.env.ENTRA_CLIENT_ID ?? "",
    clientSecret: process.env.ENTRA_CLIENT_SECRET ?? "",
    hostname: process.env.SHAREPOINT_HOSTNAME ?? "",
    siteId: process.env.SHAREPOINT_SITE_ID ?? "",
    siteUrl: process.env.SHAREPOINT_SITE_URL ?? "",
    lists: {
      onboardingRequests: process.env.SP_LIST_ONBOARDING_REQUESTS ?? "OnboardingRequests",
      portalUsers: process.env.SP_LIST_PORTAL_USERS ?? "PortalUsers",
      employees: process.env.SP_LIST_EMPLOYEES ?? "Employees",
      policies: process.env.SP_LIST_POLICIES ?? "Policies",
      policyAcceptances: process.env.SP_LIST_POLICY_ACCEPTANCES ?? "PolicyAcceptances",
      trainingModules: process.env.SP_LIST_TRAINING_MODULES ?? "TrainingModules",
      trainingProgress: process.env.SP_LIST_TRAINING_PROGRESS ?? "TrainingProgress",
      quizQuestions: process.env.SP_LIST_QUIZ_QUESTIONS ?? "QuizQuestions",
      quizAttempts: process.env.SP_LIST_QUIZ_ATTEMPTS ?? "QuizAttempts",
      approvals: process.env.SP_LIST_APPROVALS ?? "Approvals",
      departments: process.env.SP_LIST_DEPARTMENTS ?? "Departments",
      jobRoles: process.env.SP_LIST_JOB_ROLES ?? "JobRoles",
      auditLogs: process.env.SP_LIST_AUDIT_LOGS ?? "AuditLogs",
      internalNotes: process.env.SP_LIST_INTERNAL_NOTES ?? "InternalNotes",
      informationRequests: process.env.SP_LIST_INFORMATION_REQUESTS ?? "InformationRequests",
      notifications: process.env.SP_LIST_NOTIFICATIONS ?? "Notifications"
    },
    libraries: {
      onboardingDocuments: process.env.SP_LIBRARY_ONBOARDING_DOCUMENTS ?? "Onboarding Documents",
      policies: process.env.SP_LIBRARY_POLICIES ?? "Company Policies",
      training: process.env.SP_LIBRARY_TRAINING ?? "Training Resources"
    }
  };

  if (appConfig.dataProvider === "sharepoint") {
    const missing = Object.entries({
      ENTRA_TENANT_ID: config.tenantId,
      ENTRA_CLIENT_ID: config.clientId,
      ENTRA_CLIENT_SECRET: config.clientSecret,
      SHAREPOINT_SITE_ID: config.siteId
    })
      .filter(([, value]) => !value)
      .map(([key]) => key);

    if (missing.length > 0) {
      throw new Error(`Missing SharePoint configuration: ${missing.join(", ")}`);
    }
  }

  return config;
}
