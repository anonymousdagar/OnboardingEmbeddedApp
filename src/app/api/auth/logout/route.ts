import { clearPortalSession } from "@/services/auth/session";

export async function POST() {
  await clearPortalSession();
  return Response.json({ ok: true });
}
