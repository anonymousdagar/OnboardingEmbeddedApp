import type { ApprovalRepository } from "@/repositories/interfaces/ApprovalRepository";
import { mockApprovals, mockInternalNotes } from "@/repositories/mock/data";

export class MockApprovalRepository implements ApprovalRepository {
  async listByOnboardingId(onboardingId: string) {
    return mockApprovals.filter((approval) => approval.onboardingId === onboardingId);
  }

  async listInternalNotes(onboardingId: string) {
    return mockInternalNotes.filter((note) => note.onboardingId === onboardingId);
  }
}

