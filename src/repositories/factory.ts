import { appConfig } from "@/config/app";
import type { RepositoryFactory } from "@/repositories/interfaces/RepositoryFactory";
import { MockRepositoryFactory } from "@/repositories/mock/MockRepositoryFactory";
import { SharePointRepositoryFactory } from "@/repositories/sharepoint/SharePointRepositoryFactory";

export function getRepositoryFactory(): RepositoryFactory {
  if (appConfig.dataProvider === "sharepoint") {
    return new SharePointRepositoryFactory();
  }

  return new MockRepositoryFactory();
}

