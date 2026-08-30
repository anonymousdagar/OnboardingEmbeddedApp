export type ApprovalRecord = {
  approvalId: string;
  onboardingId: string;
  action: "Approve" | "Reject" | "Hold" | "Request Information" | "Verify Documents";
  fromStatus: string;
  toStatus: string;
  reason?: string;
  approvedByEmail: string;
  actionDate: string;
};

export type InternalNote = {
  noteId: string;
  onboardingId: string;
  noteBody: string;
  createdByEmail: string;
  createdDate: string;
  visibilityScope: "HR" | "ClientManagement" | "Admin";
};

