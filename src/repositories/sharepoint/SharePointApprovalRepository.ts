import { getSharePointConfig } from "@/config/sharepoint";
import type { ApprovalRepository } from "@/repositories/interfaces/ApprovalRepository";
import { mapApproval, mapInternalNote } from "@/repositories/sharepoint/mappers";
import { sharePointListClient } from "@/services/graph/sharePointLists";

export class SharePointApprovalRepository implements ApprovalRepository {
  private readonly lists = getSharePointConfig().lists;

  async listByOnboardingId(onboardingId: string) {
    const items = await sharePointListClient.listItems<Record<string, unknown>>(this.lists.approvals);
    return items.map((item) => mapApproval(item.fields)).filter((item) => item.onboardingId === onboardingId);
  }

  async listInternalNotes(onboardingId: string) {
    const items = await sharePointListClient.listItems<Record<string, unknown>>(this.lists.internalNotes);
    return items.map((item) => mapInternalNote(item.fields)).filter((item) => item.onboardingId === onboardingId);
  }
}

