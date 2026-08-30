import { getSharePointConfig } from "@/config/sharepoint";
import type { PolicyRepository } from "@/repositories/interfaces/PolicyRepository";
import { mapPolicy, mapPolicyAcceptance } from "@/repositories/sharepoint/mappers";
import { sharePointListClient } from "@/services/graph/sharePointLists";

export class SharePointPolicyRepository implements PolicyRepository {
  private readonly lists = getSharePointConfig().lists;

  async listPublished() {
    const policies = await this.listAll();
    return policies.filter((policy) => policy.status === "Published");
  }

  async listAll() {
    const items = await sharePointListClient.listItems<Record<string, unknown>>(this.lists.policies);
    return items.map((item) => mapPolicy(item.fields));
  }

  async listAcceptances(onboardingId: string) {
    const items = await sharePointListClient.listItems<Record<string, unknown>>(this.lists.policyAcceptances);
    return items.map((item) => mapPolicyAcceptance(item.fields)).filter((item) => item.onboardingId === onboardingId);
  }
}

