import { describe, expect, it } from "vitest";
import { mockDocuments, mockOnboardingRequests } from "@/repositories/mock/data";
import { getMockPrincipal } from "@/services/auth/mockAuth";
import { canDownloadDocument, canViewOnboarding } from "@/services/authorization/policies";

describe("document authorization", () => {
  it("allows an owner to view documents for their onboarding request", () => {
    const principal = getMockPrincipal("applicant");
    const onboarding = mockOnboardingRequests.find((request) => request.onboardingId === "EMP-2026-00001");
    const document = mockDocuments.find((item) => item.onboardingId === "EMP-2026-00001");

    expect(onboarding).toBeDefined();
    expect(document).toBeDefined();
    expect(canViewOnboarding(principal, onboarding!)).toBe(true);
    expect(canDownloadDocument(principal, document!, onboarding!)).toBe(true);
  });

  it("denies access when the authenticated user does not own the onboarding request", () => {
    const principal = getMockPrincipal("applicant");
    const onboarding = mockOnboardingRequests.find((request) => request.onboardingId === "EMP-2026-00002");
    const document = { ...mockDocuments[0], onboardingId: "EMP-2026-00002" };

    expect(onboarding).toBeDefined();
    expect(canDownloadDocument(principal, document, onboarding!)).toBe(false);
  });
});

