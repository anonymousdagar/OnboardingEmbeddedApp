import { getCurrentPortalSession } from "@/services/auth/session";

export async function GET() {
  const principal = await getCurrentPortalSession();

  if (!principal) {
    return Response.json({ ok: false, authenticated: false }, { status: 401 });
  }

  return Response.json({
    ok: true,
    authenticated: true,
    user: {
      userId: principal.userId,
      email: principal.email,
      displayName: principal.displayName,
      roles: principal.roles,
      identityProvider: principal.identityProvider
    }
  });
}
