import { conflict } from "@/lib/errors";
import type { ClientStatus } from "@/types/workflow";

const transitions: Record<ClientStatus, ClientStatus[]> = {
  DRAFT: ["SUBMITTED"],
  SUBMITTED: ["INTERNAL_REVIEW"],
  INTERNAL_REVIEW: ["MEETING_REQUIRED", "INFORMATION_REQUIRED", "APPROVED", "REJECTED", "ON_HOLD"],
  MEETING_REQUIRED: ["INTERNAL_REVIEW"],
  INFORMATION_REQUIRED: ["SUBMITTED"],
  APPROVED: ["AGREEMENT_PENDING"],
  AGREEMENT_PENDING: ["ORIENTATION_PENDING"],
  ORIENTATION_PENDING: ["ACTIVE"],
  ACTIVE: [],
  REJECTED: [],
  ON_HOLD: ["INTERNAL_REVIEW"]
};

export function canTransitionClient(from: ClientStatus, to: ClientStatus) {
  return transitions[from].includes(to);
}

export function assertClientTransition(from: ClientStatus, to: ClientStatus) {
  if (!canTransitionClient(from, to)) {
    throw conflict(`Invalid client workflow transition from ${from} to ${to}`);
  }
}

