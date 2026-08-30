import type { SessionPrincipal } from "@/types/auth";

export const mockPersonas: Record<string, SessionPrincipal> = {
  applicant: {
    userId: "mock-applicant-1",
    externalUserId: "mock-applicant-1",
    email: "applicant@example.com",
    displayName: "Aarav Mehta",
    identityProvider: "mock",
    roles: ["Applicant"]
  },
  client: {
    userId: "mock-client-1",
    externalUserId: "mock-client-1",
    email: "client@example.com",
    displayName: "Northwind Digital",
    identityProvider: "mock",
    roles: ["Client"]
  },
  hr: {
    userId: "mock-hr-1",
    internalUserId: "mock-hr-1",
    email: "hr@example.com",
    displayName: "HR Reviewer",
    identityProvider: "mock",
    roles: ["HR"]
  },
  admin: {
    userId: "mock-admin-1",
    internalUserId: "mock-admin-1",
    email: "admin@example.com",
    displayName: "Admin User",
    identityProvider: "mock",
    roles: ["Administrator"]
  }
};

export function getMockPrincipal(persona: keyof typeof mockPersonas = "applicant") {
  return mockPersonas[persona];
}

