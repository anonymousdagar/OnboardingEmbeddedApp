import { describe, expect, it, vi } from "vitest";

describe("SharePoint configuration", () => {
  it("throws a clear error when sharepoint mode is selected without app registration values", async () => {
    vi.stubEnv("DATA_PROVIDER", "sharepoint");
    vi.stubEnv("ENTRA_TENANT_ID", "");
    vi.stubEnv("ENTRA_CLIENT_ID", "");
    vi.stubEnv("ENTRA_CLIENT_SECRET", "");
    vi.stubEnv("SHAREPOINT_SITE_ID", "");

    vi.resetModules();
    const { getSharePointConfig } = await import("@/config/sharepoint");

    expect(() => getSharePointConfig()).toThrow("Missing SharePoint configuration");

    vi.unstubAllEnvs();
  });
});

