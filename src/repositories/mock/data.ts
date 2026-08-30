import type { DocumentMetadata } from "@/types/documents";
import type { ApplicantNotification, InformationRequest, OnboardingChecklistItem, OnboardingRequest } from "@/types/onboarding";
import type { ApprovalRecord, InternalNote } from "@/types/approvals";
import type { Policy, PolicyAcceptance } from "@/types/policies";
import type { QuizAttempt, QuizQuestion, TrainingModule, TrainingProgress } from "@/types/training";

export const mockOnboardingRequests: OnboardingRequest[] = [
  {
    onboardingId: "EMP-2026-00001",
    entityType: "Employee",
    status: "UNDER_REVIEW",
    ownerExternalUserId: "mock-applicant-1",
    ownerEmail: "applicant@example.com",
    submittedDate: "2026-08-24T09:30:00.000Z",
    lastUpdated: "2026-08-25T11:00:00.000Z",
    department: "Microsoft 365",
    profileData: {
      firstName: "Aarav",
      lastName: "Mehta",
      proposedDesignation: "SharePoint Developer"
    },
    assignedReviewerEmail: "hr@example.com"
  },
  {
    onboardingId: "CLI-2026-00001",
    entityType: "Client",
    status: "INTERNAL_REVIEW",
    ownerExternalUserId: "mock-client-1",
    ownerEmail: "client@example.com",
    submittedDate: "2026-08-23T13:00:00.000Z",
    lastUpdated: "2026-08-25T10:00:00.000Z",
    services: ["SharePoint Development", "Power Automate"],
    profileData: {
      companyName: "Northwind Digital",
      projectName: "Document Management Modernization"
    },
    assignedReviewerEmail: "client.manager@example.com"
  },
  {
    onboardingId: "EMP-2026-00002",
    entityType: "Employee",
    status: "POLICY_PENDING",
    ownerExternalUserId: "mock-applicant-2",
    ownerEmail: "second.applicant@example.com",
    submittedDate: "2026-08-22T08:00:00.000Z",
    lastUpdated: "2026-08-25T12:00:00.000Z",
    department: "Azure Integration",
    profileData: {
      firstName: "Nisha",
      lastName: "Rao",
      proposedDesignation: "Azure Integration Consultant"
    },
    assignedReviewerEmail: "hr@example.com"
  }
];

export const mockDocuments: DocumentMetadata[] = [
  {
    documentId: "DOC-00001",
    onboardingId: "EMP-2026-00001",
    entityType: "Employee",
    documentType: "Resume",
    sanitizedFilename: "resume.pdf",
    uploadedBy: "mock-applicant-1",
    uploadedDate: "2026-08-24T09:35:00.000Z",
    verificationStatus: "Pending",
    documentStatus: "Active"
  }
];

export const mockInformationRequests: InformationRequest[] = [
  {
    requestId: "REQ-00001",
    onboardingId: "EMP-2026-00001",
    message: "Please upload your previous employment relieving letter when available.",
    requestedDocumentType: "Relieving Letter",
    status: "Open",
    createdDate: "2026-08-25T10:45:00.000Z"
  }
];

export const mockApplicantNotifications: ApplicantNotification[] = [
  {
    notificationId: "NOT-00001",
    onboardingId: "EMP-2026-00001",
    title: "Application received",
    message: "Your employee onboarding application is now under HR review.",
    status: "Unread",
    createdDate: "2026-08-24T09:45:00.000Z"
  },
  {
    notificationId: "NOT-00002",
    onboardingId: "EMP-2026-00001",
    title: "Information requested",
    message: "HR requested one additional employment document.",
    status: "Unread",
    createdDate: "2026-08-25T10:45:00.000Z"
  }
];

export const mockChecklist: Record<string, OnboardingChecklistItem[]> = {
  "EMP-2026-00001": [
    { label: "Complete profile", completed: true },
    { label: "Upload resume", completed: true },
    { label: "Upload certificates", completed: false },
    { label: "Respond to information requests", completed: false },
    { label: "Wait for HR review", completed: false }
  ],
  "CLI-2026-00001": [
    { label: "Submit company profile", completed: true },
    { label: "Select requested services", completed: true },
    { label: "Provide requirement details", completed: true },
    { label: "Upload supporting documents", completed: false },
    { label: "Wait for internal review", completed: false }
  ]
};

export const mockApprovals: ApprovalRecord[] = [
  {
    approvalId: "APR-00001",
    onboardingId: "EMP-2026-00001",
    action: "Request Information",
    fromStatus: "UNDER_REVIEW",
    toStatus: "INFORMATION_REQUIRED",
    reason: "Relieving letter is pending.",
    approvedByEmail: "hr@example.com",
    actionDate: "2026-08-25T10:45:00.000Z"
  },
  {
    approvalId: "APR-00002",
    onboardingId: "CLI-2026-00001",
    action: "Approve",
    fromStatus: "SUBMITTED",
    toStatus: "INTERNAL_REVIEW",
    approvedByEmail: "client.manager@example.com",
    actionDate: "2026-08-25T09:45:00.000Z"
  }
];

export const mockInternalNotes: InternalNote[] = [
  {
    noteId: "NOTE-00001",
    onboardingId: "EMP-2026-00001",
    noteBody: "Candidate has strong SharePoint background. Verify relieving letter before final review.",
    createdByEmail: "hr@example.com",
    createdDate: "2026-08-25T11:20:00.000Z",
    visibilityScope: "HR"
  }
];

export const mockPolicies: Policy[] = [
  {
    policyId: "POL-SEC",
    policyName: "Information Security Policy",
    description: "Security practices for protecting company and client information.",
    category: "Security",
    version: "2.1",
    effectiveDate: "2026-08-01",
    mandatory: true,
    applicableDepartments: ["All"],
    status: "Published"
  },
  {
    policyId: "POL-COC",
    policyName: "Code of Conduct",
    description: "Expected workplace behavior and professional conduct.",
    category: "HR",
    version: "1.4",
    effectiveDate: "2026-07-15",
    mandatory: true,
    applicableDepartments: ["All"],
    status: "Published"
  },
  {
    policyId: "POL-WFH",
    policyName: "Work From Home Policy",
    description: "Remote work expectations, availability, and equipment guidelines.",
    category: "HR",
    version: "1.0",
    effectiveDate: "2026-06-01",
    mandatory: false,
    applicableDepartments: ["All"],
    status: "Published"
  }
];

export const mockPolicyAcceptances: PolicyAcceptance[] = [
  {
    acceptanceId: "ACC-00001",
    onboardingId: "EMP-2026-00002",
    userEmail: "second.applicant@example.com",
    policyId: "POL-SEC",
    policyVersion: "2.1",
    acceptedDate: "2026-08-25T12:30:00.000Z",
    fullNameConfirmation: "Nisha Rao"
  }
];

export const mockTrainingModules: TrainingModule[] = [
  {
    trainingId: "TRN-WELCOME",
    title: "Welcome to the Company",
    description: "Company overview, onboarding expectations, and important contacts.",
    durationMinutes: 18,
    mandatory: true,
    category: "HR",
    displayOrder: 1,
    quizRequired: false,
    completionCriteria: "Confirmation",
    status: "Published"
  },
  {
    trainingId: "TRN-SEC",
    title: "Security Awareness",
    description: "Information security basics for internal and client project work.",
    durationMinutes: 30,
    mandatory: true,
    category: "Security",
    displayOrder: 2,
    quizRequired: true,
    completionCriteria: "Quiz",
    status: "Published"
  }
];

export const mockTrainingProgress: TrainingProgress[] = [
  {
    progressId: "TP-00001",
    onboardingId: "EMP-2026-00002",
    trainingId: "TRN-WELCOME",
    status: "Completed",
    watchPercent: 100,
    userConfirmed: true,
    completedDate: "2026-08-25T13:00:00.000Z"
  },
  {
    progressId: "TP-00002",
    onboardingId: "EMP-2026-00002",
    trainingId: "TRN-SEC",
    status: "In Progress",
    watchPercent: 60,
    userConfirmed: false,
    quizPassed: false
  }
];

export const mockQuizQuestions: QuizQuestion[] = [
  {
    questionId: "QQ-00001",
    trainingId: "TRN-SEC",
    questionType: "True / False",
    questionText: "Client confidential documents must only be accessed through approved systems.",
    options: ["True", "False"],
    correctAnswer: "True"
  },
  {
    questionId: "QQ-00002",
    trainingId: "TRN-SEC",
    questionType: "Multiple Choice",
    questionText: "What should you do if you suspect an account compromise?",
    options: ["Ignore it", "Report immediately", "Share the password", "Download all documents"],
    correctAnswer: "Report immediately"
  }
];

export const mockQuizAttempts: QuizAttempt[] = [
  {
    attemptId: "QA-00001",
    onboardingId: "EMP-2026-00002",
    trainingId: "TRN-SEC",
    score: 50,
    passed: false,
    attemptedDate: "2026-08-25T13:15:00.000Z"
  }
];
