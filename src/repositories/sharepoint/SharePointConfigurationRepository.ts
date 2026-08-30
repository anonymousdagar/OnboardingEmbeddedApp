import { getSharePointConfig } from "@/config/sharepoint";
import type { ConfigurationRepository } from "@/repositories/interfaces/ConfigurationRepository";
import { text } from "@/repositories/sharepoint/mappers";
import { sharePointListClient } from "@/services/graph/sharePointLists";

export class SharePointConfigurationRepository implements ConfigurationRepository {
  private readonly lists = getSharePointConfig().lists;

  async listDepartments() {
    const items = await sharePointListClient.listItems<Record<string, unknown>>(this.lists.departments);
    return items.map((item) => text(item.fields.Title)).filter(Boolean);
  }
}
