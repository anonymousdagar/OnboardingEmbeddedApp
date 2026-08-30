import { describe, expect, it } from "vitest";
import { evaluateFinalApprovalReadiness } from "@/services/onboarding/readiness";
import { mockPolicies, mockPolicyAcceptances, mockTrainingModules, mockTrainingProgress } from "@/repositories/mock/data";

describe("final approval readiness", () => {
  it("blocks final approval when mandatory policy is not accepted", () => {
    const result = evaluateFinalApprovalReadiness({
      policies: mockPolicies,
      acceptances: [],
      trainingModules: [],
      trainingProgress: [],
      documentsVerified: true
    });

    expect(result.ready).toBe(false);
    expect(result.missing.some((item) => item.startsWith("Policy:"))).toBe(true);
  });

  it("blocks final approval when mandatory training or quiz is incomplete", () => {
    const result = evaluateFinalApprovalReadiness({
      policies: mockPolicies,
      acceptances: mockPolicyAcceptances,
      trainingModules: mockTrainingModules,
      trainingProgress: mockTrainingProgress,
      documentsVerified: true
    });

    expect(result.ready).toBe(false);
    expect(result.missing).toContain("Training: Security Awareness");
  });
});

