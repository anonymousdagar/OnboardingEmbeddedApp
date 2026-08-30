import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import type { OnboardingRequest } from "@/types/onboarding";

const storePath = resolve(process.cwd(), ".data", "onboarding-requests.json");

export async function listLocalOnboardingRequests() {
  try {
    const content = await readFile(storePath, "utf8");
    const parsed = JSON.parse(content) as unknown;
    return Array.isArray(parsed) ? (parsed as OnboardingRequest[]) : [];
  } catch {
    return [];
  }
}

export async function saveLocalOnboardingRequest(request: OnboardingRequest) {
  const requests = await listLocalOnboardingRequests();
  requests.push(request);
  await mkdir(dirname(storePath), { recursive: true });
  await writeFile(storePath, JSON.stringify(requests, null, 2), "utf8");
}
