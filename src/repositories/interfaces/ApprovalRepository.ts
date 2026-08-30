import type { ApprovalRecord, InternalNote } from "@/types/approvals";

export interface ApprovalRepository {
  listByOnboardingId(onboardingId: string): Promise<ApprovalRecord[]>;
  listInternalNotes(onboardingId: string): Promise<InternalNote[]>;
}
