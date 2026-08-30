import { NextResponse } from "next/server";
import { getSharePointConfig } from "@/config/sharepoint";
import { graphClient } from "@/services/graph/graphClient";

export async function GET() {
  try {
    const config = getSharePointConfig();
    const missing = Object.entries({
      ENTRA_TENANT_ID: config.tenantId,
      ENTRA_CLIENT_ID: config.clientId,
      ENTRA_CLIENT_SECRET: config.clientSecret,
      SHAREPOINT_SITE_ID: config.siteId
    })
      .filter(([, value]) => !value)
      .map(([key]) => key);

    if (missing.length > 0) {
      return NextResponse.json(
        {
          ok: false,
          error: `Missing SharePoint configuration: ${missing.join(", ")}`
        },
        { status: 400 }
      );
    }

    const site = await graphClient.request<{ id: string; displayName?: string; webUrl?: string }>(`/sites/${config.siteId}`);
    const drives = await graphClient.request<{ value: Array<{ id: string; name: string }> }>(`/sites/${config.siteId}/drives`);

    return NextResponse.json({
      ok: true,
      site,
      libraries: drives.value.map((drive) => drive.name)
    });
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        error: error instanceof Error ? error.message : "Unknown SharePoint health error"
      },
      { status: 500 }
    );
  }
}
