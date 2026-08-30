export const appRoles = [
  "Applicant",
  "Employee",
  "Client",
  "HR",
  "HR Manager",
  "Client Manager",
  "Administrator",
  "Super Administrator"
] as const;

export type AppRole = (typeof appRoles)[number];

export type IdentityProvider = "entra-id" | "entra-external-id" | "portal" | "mock";

export type SessionPrincipal = {
  userId: string;
  email: string;
  displayName: string;
  identityProvider: IdentityProvider;
  roles: AppRole[];
  externalUserId?: string;
  internalUserId?: string;
};
