import type { PolicyRepository } from "@/repositories/interfaces/PolicyRepository";
import { mockPolicies, mockPolicyAcceptances } from "@/repositories/mock/data";

export class MockPolicyRepository implements PolicyRepository {
  async listPublished() {
    return mockPolicies.filter((policy) => policy.status === "Published");
  }

  async listAll() {
    return mockPolicies;
  }

  async listAcceptances(onboardingId: string) {
    return mockPolicyAcceptances.filter((acceptance) => acceptance.onboardingId === onboardingId);
  }
}

