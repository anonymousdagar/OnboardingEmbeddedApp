import { conflict } from "@/lib/errors";
import type { EmployeeStatus } from "@/types/workflow";

const transitions: Record<EmployeeStatus, EmployeeStatus[]> = {
  DRAFT: ["SUBMITTED"],
  SUBMITTED: ["UNDER_REVIEW"],
  UNDER_REVIEW: ["INITIAL_APPROVED", "INFORMATION_REQUIRED", "ON_HOLD", "REJECTED"],
  INFORMATION_REQUIRED: ["SUBMITTED"],
  INITIAL_APPROVED: ["POLICY_PENDING"],
  POLICY_PENDING: ["TRAINING_PENDING"],
  TRAINING_PENDING: ["DOCUMENT_VERIFICATION"],
  DOCUMENT_VERIFICATION: ["READY_FOR_FINAL_APPROVAL"],
  READY_FOR_FINAL_APPROVAL: ["APPROVED"],
  APPROVED: ["COMPLETED"],
  REJECTED: [],
  ON_HOLD: ["UNDER_REVIEW"],
  COMPLETED: []
};

export function canTransitionEmployee(from: EmployeeStatus, to: EmployeeStatus) {
  return transitions[from].includes(to);
}

export function assertEmployeeTransition(from: EmployeeStatus, to: EmployeeStatus) {
  if (!canTransitionEmployee(from, to)) {
    throw conflict(`Invalid employee workflow transition from ${from} to ${to}`);
  }
}

