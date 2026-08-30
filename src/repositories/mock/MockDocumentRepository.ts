import type { DocumentMetadata } from "@/types/documents";
import type { DocumentRepository } from "@/repositories/interfaces/DocumentRepository";
import { mockDocuments } from "@/repositories/mock/data";

export class MockDocumentRepository implements DocumentRepository {
  async listByOnboardingId(onboardingId: string): Promise<DocumentMetadata[]> {
    return mockDocuments.filter((document) => document.onboardingId === onboardingId);
  }
}

