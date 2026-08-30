import type { AppRole } from "@/types/auth";

export type PortalUserStatus = "Active" | "Inactive";

export type PortalUser = {
  userId: string;
  username: string;
  email: string;
  displayName: string;
  role: AppRole;
  status: PortalUserStatus;
  passwordHash: string;
  passwordSalt: string;
  createdDate: string;
  mustChangePassword: boolean;
};

export type CreatePortalUser = {
  username: string;
  email: string;
  displayName: string;
  role: AppRole;
  password: string;
  mustChangePassword?: boolean;
};
