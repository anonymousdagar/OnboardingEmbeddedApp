import { internalReviewRoles, policyManagerRoles, trainingManagerRoles, userManagerRoles } from "@/config/roles";
import type { SessionPrincipal } from "@/types/auth";
import type { DocumentMetadata } from "@/types/documents";
import type { OnboardingRequest } from "@/types/onboarding";

function hasAnyRole(principal: SessionPrincipal, roles: readonly string[]) {
  return principal.roles.some((role) => roles.includes(role));
}

export function canViewOnboarding(principal: SessionPrincipal, onboarding: OnboardingRequest) {
  if (hasAnyRole(principal, internalReviewRoles)) {
    return true;
  }

  return Boolean(principal.externalUserId && principal.externalUserId === onboarding.ownerExternalUserId);
}

export function canEditOnboarding(principal: SessionPrincipal, onboarding: OnboardingRequest) {
  return onboarding.status === "DRAFT" && canViewOnboarding(principal, onboarding);
}

export function canSubmitOnboarding(principal: SessionPrincipal, onboarding: OnboardingRequest) {
  return onboarding.status === "DRAFT" && canViewOnboarding(principal, onboarding);
}

export function canReviewApplication(principal: SessionPrincipal) {
  return hasAnyRole(principal, internalReviewRoles);
}

export function canApproveEmployee(principal: SessionPrincipal) {
  return hasAnyRole(principal, ["HR Manager", "Administrator", "Super Administrator"]);
}

export function canApproveClient(principal: SessionPrincipal) {
  return hasAnyRole(principal, ["Client Manager", "Administrator", "Super Administrator"]);
}

export function canManagePolicies(principal: SessionPrincipal) {
  return hasAnyRole(principal, policyManagerRoles);
}

export function canManageTraining(principal: SessionPrincipal) {
  return hasAnyRole(principal, trainingManagerRoles);
}

export function canManageUsers(principal: SessionPrincipal) {
  return hasAnyRole(principal, userManagerRoles);
}

export function canViewInternalNotes(principal: SessionPrincipal) {
  return hasAnyRole(principal, internalReviewRoles);
}

export function canDownloadDocument(principal: SessionPrincipal, document: DocumentMetadata, onboarding: OnboardingRequest) {
  return document.documentStatus === "Active" && document.onboardingId === onboarding.onboardingId && canViewOnboarding(principal, onboarding);
}

