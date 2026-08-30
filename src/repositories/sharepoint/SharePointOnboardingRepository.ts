import { getSharePointConfig } from "@/config/sharepoint";
import type { OnboardingRepository } from "@/repositories/interfaces/OnboardingRepository";
import { mapChecklist, mapInformationRequest, mapNotification, mapOnboarding } from "@/repositories/sharepoint/mappers";
import { sharePointListClient } from "@/services/graph/sharePointLists";

export class SharePointOnboardingRepository implements OnboardingRepository {
  private readonly lists = getSharePointConfig().lists;

  async listRecent() {
    return this.listSharePointOnboardingRequests();
  }

  async listByEntityType(entityType: "Employee" | "Client") {
    const items = await this.listRecent();
    return items.filter((item) => item.entityType === entityType);
  }

  async findById(onboardingId: string) {
    const items = await this.listRecent();
    return items.find((item) => item.onboardingId === onboardingId) ?? null;
  }

  async findByOwnerExternalUserId(ownerExternalUserId: string) {
    const items = await this.listRecent();
    return items.filter((item) => item.ownerExternalUserId === ownerExternalUserId);
  }

  async getDashboardMetrics() {
    const items = await this.listRecent();
    return {
      pendingEmployees: items.filter((item) => item.entityType === "Employee" && item.status !== "COMPLETED").length,
      pendingClients: items.filter((item) => item.entityType === "Client" && item.status !== "ACTIVE").length,
      policyPending: items.filter((item) => item.status === "POLICY_PENDING").length,
      trainingPending: items.filter((item) => item.status === "TRAINING_PENDING").length,
      readyForFinalApproval: items.filter((item) => item.status === "READY_FOR_FINAL_APPROVAL").length,
      employeesOnboardedThisMonth: 0,
      clientsOnboardedThisMonth: 0
    };
  }

  async listInformationRequests(onboardingId: string) {
    const items = await this.listSharePointItems(this.lists.informationRequests);
    return items.map((item) => mapInformationRequest(item.fields)).filter((item) => item.onboardingId === onboardingId);
  }

  async listApplicantNotifications(onboardingId: string) {
    const items = await this.listSharePointItems(this.lists.notifications);
    return items.map((item) => mapNotification(item.fields)).filter((item) => item.onboardingId === onboardingId);
  }

  async listChecklist(onboardingId: string) {
    const request = await this.findById(onboardingId);
    return request ? mapChecklist({ ChecklistData: request.profileData.ChecklistData }) : [];
  }

  private async listSharePointOnboardingRequests() {
    const items = await this.listSharePointItems(this.lists.onboardingRequests, "&$top=50&$orderby=fields/LastUpdated desc");
    return items.map((item) => mapOnboarding(item.fields));
  }

  private async listSharePointItems(listName: string, query = "") {
    try {
      return await sharePointListClient.listItems<Record<string, unknown>>(listName, query);
    } catch (error) {
      if (isRecoverableSharePointError(error)) {
        return [];
      }

      throw error;
    }
  }
}

function isRecoverableSharePointError(error: unknown) {
  return (
    error instanceof Error &&
    (error.message.includes("itemNotFound") ||
      error.message.includes("404 Not Found") ||
      error.message.includes("accessDenied") ||
      error.message.includes("403 Forbidden") ||
      error.message.includes("Field '") ||
      error.message.includes("is not recognized"))
  );
}
