import { getSharePointConfig } from "@/config/sharepoint";
import { graphClient } from "@/services/graph/graphClient";

type GraphListItem<TFields> = {
  id: string;
  fields: TFields;
};

type GraphListResponse<TFields> = {
  value: Array<GraphListItem<TFields>>;
};

export class SharePointListClient {
  private readonly siteId = getSharePointConfig().siteId;

  async listItems<TFields>(listName: string, query = "") {
    const path = `/sites/${this.siteId}/lists/${encodeURIComponent(listName)}/items?expand=fields${query}`;
    const response = await graphClient.request<GraphListResponse<TFields>>(path);
    return response.value;
  }

  async createItem<TFields extends Record<string, unknown>>(listName: string, fields: TFields) {
    return graphClient.request(`/sites/${this.siteId}/lists/${encodeURIComponent(listName)}/items`, {
      method: "POST",
      body: { fields }
    });
  }
}

export const sharePointListClient = new SharePointListClient();

