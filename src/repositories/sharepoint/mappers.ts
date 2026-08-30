import type { ApprovalRecord, InternalNote } from "@/types/approvals";
import type { DocumentMetadata } from "@/types/documents";
import type { ApplicantNotification, InformationRequest, OnboardingChecklistItem, OnboardingRequest } from "@/types/onboarding";
import type { Policy, PolicyAcceptance } from "@/types/policies";
import type { QuizAttempt, QuizQuestion, TrainingModule, TrainingProgress } from "@/types/training";

export function text(value: unknown, fallback = "") {
  return typeof value === "string" ? value : fallback;
}

export function bool(value: unknown) {
  return value === true || value === "true" || value === "Yes";
}

export function numberValue(value: unknown, fallback = 0) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

export function jsonArray(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value.map(String);
  }
  if (typeof value !== "string" || value.trim() === "") {
    return [];
  }
  try {
    const parsed = JSON.parse(value) as unknown;
    return Array.isArray(parsed) ? parsed.map(String) : [];
  } catch {
    return value.split(",").map((item) => item.trim()).filter(Boolean);
  }
}

export function jsonObject(value: unknown): Record<string, unknown> {
  if (value && typeof value === "object" && !Array.isArray(value)) {
    return value as Record<string, unknown>;
  }
  if (typeof value !== "string" || value.trim() === "") {
    return {};
  }
  try {
    const parsed = JSON.parse(value) as unknown;
    return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? (parsed as Record<string, unknown>) : {};
  } catch {
    return {};
  }
}

export function mapOnboarding(fields: Record<string, unknown>): OnboardingRequest {
  return {
    onboardingId: text(fields.OnboardingID),
    entityType: text(fields.EntityType) === "Client" ? "Client" : "Employee",
    status: text(fields.Status),
    ownerExternalUserId: text(fields.OwnerExternalUserID),
    ownerEmail: text(fields.OwnerEmail),
    submittedDate: text(fields.SubmittedDate) || undefined,
    lastUpdated: text(fields.LastUpdated, new Date().toISOString()),
    department: text(fields.Department) || undefined,
    services: jsonArray(fields.Services),
    profileData: jsonObject(fields.ProfileData),
    assignedReviewerEmail: text(fields.AssignedReviewerEmail) || undefined
  };
}

export function mapDocument(fields: Record<string, unknown>, fallback: { id: string; name: string }): DocumentMetadata {
  return {
    documentId: fallback.id,
    onboardingId: text(fields.OnboardingID),
    entityType: text(fields.EntityType) === "Client" ? "Client" : "Employee",
    documentType: text(fields.DocumentType, "Document"),
    sanitizedFilename: text(fields.SanitizedFilename, fallback.name),
    uploadedBy: text(fields.UploadedBy),
    uploadedDate: text(fields.UploadedDate, new Date().toISOString()),
    verificationStatus: text(fields.VerificationStatus, "Pending") as DocumentMetadata["verificationStatus"],
    documentStatus: text(fields.DocumentStatus, "Active") as DocumentMetadata["documentStatus"]
  };
}

export function mapInformationRequest(fields: Record<string, unknown>): InformationRequest {
  return {
    requestId: text(fields.RequestID),
    onboardingId: text(fields.OnboardingID),
    message: text(fields.Message),
    requestedDocumentType: text(fields.RequestedDocumentType) || undefined,
    status: text(fields.Status, "Open") as InformationRequest["status"],
    createdDate: text(fields.CreatedDate, new Date().toISOString())
  };
}

export function mapNotification(fields: Record<string, unknown>): ApplicantNotification {
  return {
    notificationId: text(fields.NotificationID),
    onboardingId: text(fields.EntityID),
    title: text(fields.Title),
    message: text(fields.BodyJson),
    status: text(fields.Status, "Unread") === "Read" ? "Read" : "Unread",
    createdDate: text(fields.CreatedDate, new Date().toISOString())
  };
}

export function mapChecklist(fields: Record<string, unknown>): OnboardingChecklistItem[] {
  const data = jsonObject(fields.ChecklistData);
  const items = data.items;
  if (!Array.isArray(items)) {
    return [];
  }
  return items.map((item) => ({
    label: text((item as Record<string, unknown>).label),
    completed: bool((item as Record<string, unknown>).completed)
  }));
}

export function mapPolicy(fields: Record<string, unknown>): Policy {
  return {
    policyId: text(fields.PolicyID),
    policyName: text(fields.PolicyName, text(fields.Title)),
    description: text(fields.Description),
    category: text(fields.Category),
    version: text(fields.PolicyVersion, text(fields.Version, "1.0")),
    effectiveDate: text(fields.EffectiveDate),
    mandatory: bool(fields.Mandatory),
    applicableDepartments: jsonArray(fields.ApplicableDepartments),
    status: normalizeStatus(text(fields.Status)) as Policy["status"]
  };
}

export function mapPolicyAcceptance(fields: Record<string, unknown>): PolicyAcceptance {
  return {
    acceptanceId: text(fields.AcceptanceID),
    onboardingId: text(fields.OnboardingID),
    userEmail: text(fields.UserEmail),
    policyId: text(fields.PolicyID),
    policyVersion: text(fields.PolicyVersion),
    acceptedDate: text(fields.AcceptedDate),
    fullNameConfirmation: text(fields.FullNameConfirmation)
  };
}

export function mapTrainingModule(fields: Record<string, unknown>): TrainingModule {
  return {
    trainingId: text(fields.TrainingID),
    title: text(fields.Title),
    description: text(fields.Description),
    videoUrl: text(fields.VideoURL) || undefined,
    durationMinutes: numberValue(fields.DurationMinutes),
    mandatory: bool(fields.Mandatory),
    category: text(fields.Category),
    displayOrder: numberValue(fields.DisplayOrder),
    quizRequired: bool(fields.QuizRequired),
    completionCriteria: text(fields.CompletionCriteria, "Confirmation") as TrainingModule["completionCriteria"],
    status: normalizeStatus(text(fields.Status)) as TrainingModule["status"]
  };
}

export function mapTrainingProgress(fields: Record<string, unknown>): TrainingProgress {
  return {
    progressId: text(fields.ProgressID),
    onboardingId: text(fields.OnboardingID),
    trainingId: text(fields.TrainingID),
    status: text(fields.Status, "Not Started") as TrainingProgress["status"],
    watchPercent: numberValue(fields.WatchPercent),
    userConfirmed: bool(fields.UserConfirmed),
    quizPassed: bool(fields.QuizPassed),
    completedDate: text(fields.CompletedDate) || undefined
  };
}

export function mapQuizQuestion(fields: Record<string, unknown>): QuizQuestion {
  return {
    questionId: text(fields.QuestionID),
    trainingId: text(fields.TrainingID),
    questionType: text(fields.QuestionType, "Multiple Choice") as QuizQuestion["questionType"],
    questionText: text(fields.QuestionText),
    options: jsonArray(fields.OptionsJson),
    correctAnswer: text(fields.CorrectAnswerJson)
  };
}

export function mapQuizAttempt(fields: Record<string, unknown>): QuizAttempt {
  return {
    attemptId: text(fields.AttemptID),
    onboardingId: text(fields.OnboardingID),
    trainingId: text(fields.TrainingID),
    score: numberValue(fields.Score),
    passed: bool(fields.Passed),
    attemptedDate: text(fields.AttemptedDate)
  };
}

export function mapApproval(fields: Record<string, unknown>): ApprovalRecord {
  return {
    approvalId: text(fields.ApprovalID),
    onboardingId: text(fields.OnboardingID),
    action: text(fields.Action, "Approve") as ApprovalRecord["action"],
    fromStatus: text(fields.FromStatus),
    toStatus: text(fields.ToStatus),
    reason: text(fields.Reason) || undefined,
    approvedByEmail: text(fields.ApprovedByEmail),
    actionDate: text(fields.ActionDate)
  };
}

export function mapInternalNote(fields: Record<string, unknown>): InternalNote {
  return {
    noteId: text(fields.NoteID),
    onboardingId: text(fields.OnboardingID),
    noteBody: text(fields.NoteBody),
    createdByEmail: text(fields.CreatedByEmail),
    createdDate: text(fields.CreatedDate),
    visibilityScope: text(fields.VisibilityScope, "HR") as InternalNote["visibilityScope"]
  };
}

function normalizeStatus(value: string) {
  const lowered = value.toLowerCase();
  if (lowered === "published") return "Published";
  if (lowered === "retired") return "Retired";
  return "Draft";
}
