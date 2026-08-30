export type DocumentMetadata = {
  documentId: string;
  onboardingId: string;
  entityType: "Employee" | "Client";
  documentType: string;
  sanitizedFilename: string;
  uploadedBy: string;
  uploadedDate: string;
  verificationStatus: "Pending" | "Verified" | "Rejected";
  documentStatus: "Active" | "Deleted" | "Superseded";
};

