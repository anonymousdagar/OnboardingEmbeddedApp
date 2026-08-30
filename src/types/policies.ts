export type Policy = {
  policyId: string;
  policyName: string;
  description: string;
  category: string;
  version: string;
  effectiveDate: string;
  mandatory: boolean;
  applicableDepartments: string[];
  status: "Draft" | "Published" | "Retired";
};

export type PolicyAcceptance = {
  acceptanceId: string;
  onboardingId: string;
  userEmail: string;
  policyId: string;
  policyVersion: string;
  acceptedDate: string;
  fullNameConfirmation: string;
};

