import type { Policy, PolicyAcceptance } from "@/types/policies";

export interface PolicyRepository {
  listPublished(): Promise<Policy[]>;
  listAll(): Promise<Policy[]>;
  listAcceptances(onboardingId: string): Promise<PolicyAcceptance[]>;
}
