import { getSharePointConfig } from "@/config/sharepoint";
import type { DocumentRepository } from "@/repositories/interfaces/DocumentRepository";
import { mapDocument } from "@/repositories/sharepoint/mappers";
import { documentLibraryClient } from "@/services/graph/documentLibraries";

export class SharePointDocumentRepository implements DocumentRepository {
  private readonly libraries = getSharePointConfig().libraries;

  async listByOnboardingId(onboardingId: string) {
    const entityFolder = onboardingId.startsWith("CLI-") ? "Clients" : "Employees";
    const children = await documentLibraryClient.listChildren(this.libraries.onboardingDocuments, `${entityFolder}/${onboardingId}`);
    return children
      .filter((item) => item.file)
      .map((item) => mapDocument(item.listItem?.fields ?? { OnboardingID: onboardingId }, { id: item.id, name: item.name }));
  }
}

