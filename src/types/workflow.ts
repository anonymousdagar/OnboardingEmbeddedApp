export const employeeStatuses = [
  "DRAFT",
  "SUBMITTED",
  "UNDER_REVIEW",
  "INFORMATION_REQUIRED",
  "INITIAL_APPROVED",
  "POLICY_PENDING",
  "TRAINING_PENDING",
  "DOCUMENT_VERIFICATION",
  "READY_FOR_FINAL_APPROVAL",
  "APPROVED",
  "REJECTED",
  "ON_HOLD",
  "COMPLETED"
] as const;

export type EmployeeStatus = (typeof employeeStatuses)[number];

export const clientStatuses = [
  "DRAFT",
  "SUBMITTED",
  "INTERNAL_REVIEW",
  "MEETING_REQUIRED",
  "INFORMATION_REQUIRED",
  "APPROVED",
  "AGREEMENT_PENDING",
  "ORIENTATION_PENDING",
  "ACTIVE",
  "REJECTED",
  "ON_HOLD"
] as const;

export type ClientStatus = (typeof clientStatuses)[number];

export type EntityType = "Employee" | "Client";

