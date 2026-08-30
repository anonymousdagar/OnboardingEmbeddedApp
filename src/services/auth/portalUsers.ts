import { getSharePointConfig } from "@/config/sharepoint";
import { text, bool } from "@/repositories/sharepoint/mappers";
import { sharePointListClient } from "@/services/graph/sharePointLists";
import { hashPassword } from "@/services/auth/password";
import { appRoles, type AppRole } from "@/types/auth";
import type { CreatePortalUser, PortalUser } from "@/types/portalUsers";

export class PortalUserService {
  private readonly listName = getSharePointConfig().lists.portalUsers;

  async findByUsername(username: string) {
    const normalizedUsername = normalizeUsername(username);
    const users = await this.listUsers();
    return users.find((user) => normalizeUsername(user.username) === normalizedUsername) ?? null;
  }

  async createUser(input: CreatePortalUser) {
    const existing = await this.findByUsername(input.username);
    if (existing) {
      throw new Error("Portal username already exists.");
    }

    const { hash, salt } = hashPassword(input.password);
    const now = new Date().toISOString();
    const userId = `USR-${Date.now()}`;
    const portalUser = {
      userId,
      username: input.username,
      email: input.email,
      displayName: input.displayName,
      role: input.role,
      status: "Active",
      passwordHash: hash,
      passwordSalt: salt,
      mustChangePassword: input.mustChangePassword ?? true,
      createdDate: now
    } satisfies PortalUser;

    await sharePointListClient.createItem(this.listName, {
      Title: input.username,
      UserID: userId,
      PortalUsername: input.username,
      Email: input.email,
      DisplayName: input.displayName,
      Role: input.role,
      Status: "Active",
      PasswordHash: hash,
      PasswordSalt: salt,
      MustChangePassword: input.mustChangePassword ?? true,
      CreatedDate: now
    });

    return portalUser;
  }

  private async listUsers() {
    const items = await sharePointListClient.listItems<Record<string, unknown>>(this.listName);
    return items.map((item) => mapPortalUser(item.fields));
  }
}

export const portalUserService = new PortalUserService();

function mapPortalUser(fields: Record<string, unknown>): PortalUser {
  return {
    userId: text(fields.UserID),
    username: text(fields.PortalUsername, text(fields.Title)),
    email: text(fields.Email),
    displayName: text(fields.DisplayName, text(fields.Title)),
    role: normalizeRole(text(fields.Role, "Employee")),
    status: text(fields.Status, "Active") === "Inactive" ? "Inactive" : "Active",
    passwordHash: text(fields.PasswordHash),
    passwordSalt: text(fields.PasswordSalt),
    mustChangePassword: bool(fields.MustChangePassword),
    createdDate: text(fields.CreatedDate, new Date().toISOString())
  };
}

function normalizeUsername(username: string) {
  return username.trim().toLowerCase();
}

function normalizeRole(role: string): AppRole {
  const normalized = role.trim().toLowerCase();
  const match = appRoles.find((appRole) => appRole.toLowerCase() === normalized);

  if (match) {
    return match;
  }

  if (["hr reviewer", "human resources", "human resource"].includes(normalized)) {
    return "HR";
  }

  return "Employee";
}
