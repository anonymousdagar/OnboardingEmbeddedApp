import type { DocumentMetadata } from "@/types/documents";

export interface DocumentRepository {
  listByOnboardingId(onboardingId: string): Promise<DocumentMetadata[]>;
}

