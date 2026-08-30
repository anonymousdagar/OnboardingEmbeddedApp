import { describe, expect, it } from "vitest";
import { mockOnboardingRequests } from "@/repositories/mock/data";
import { getMockPrincipal } from "@/services/auth/mockAuth";
import { canManagePolicies, canManageTraining, canReviewApplication, canViewInternalNotes, canViewOnboarding } from "@/services/authorization/policies";

describe("authorization policies", () => {
  it("allows an applicant to view their own onboarding request", () => {
    const principal = getMockPrincipal("applicant");
    const request = mockOnboardingRequests.find((item) => item.onboardingId === "EMP-2026-00001");

    expect(request).toBeDefined();
    expect(canViewOnboarding(principal, request!)).toBe(true);
  });

  it("denies an applicant access to another applicant onboarding request", () => {
    const principal = getMockPrincipal("applicant");
    const request = mockOnboardingRequests.find((item) => item.onboardingId === "EMP-2026-00002");

    expect(request).toBeDefined();
    expect(canViewOnboarding(principal, request!)).toBe(false);
  });

  it("allows HR to review applications and see internal notes", () => {
    const principal = getMockPrincipal("hr");

    expect(canReviewApplication(principal)).toBe(true);
    expect(canViewInternalNotes(principal)).toBe(true);
  });

  it("restricts policy and training management to manager/admin roles", () => {
    expect(canManagePolicies(getMockPrincipal("hr"))).toBe(false);
    expect(canManageTraining(getMockPrincipal("admin"))).toBe(true);
  });
});
