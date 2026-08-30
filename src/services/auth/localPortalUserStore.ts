import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import type { PortalUser } from "@/types/portalUsers";

const storePath = resolve(process.cwd(), ".data", "portal-users.json");

export async function listLocalPortalUsers() {
  try {
    const content = await readFile(storePath, "utf8");
    const parsed = JSON.parse(content) as unknown;
    return Array.isArray(parsed) ? (parsed as PortalUser[]) : [];
  } catch {
    return [];
  }
}

export async function saveLocalPortalUser(user: PortalUser) {
  const users = await listLocalPortalUsers();
  users.push(user);
  await mkdir(dirname(storePath), { recursive: true });
  await writeFile(storePath, JSON.stringify(users, null, 2), "utf8");
}
