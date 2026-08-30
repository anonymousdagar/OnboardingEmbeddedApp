import { loginSchema } from "@/schemas/auth";
import { verifyPassword } from "@/services/auth/password";
import { portalUserService } from "@/services/auth/portalUsers";
import { createPortalSession } from "@/services/auth/session";

export async function POST(request: Request) {
  const payload = loginSchema.safeParse(await request.json().catch(() => null));

  if (!payload.success) {
    return Response.json({ ok: false, error: "Enter a valid username and password." }, { status: 400 });
  }

  const user = await portalUserService.findByUsername(payload.data.username);
  if (!user || user.status !== "Active" || !verifyPassword(payload.data.password, user.passwordHash, user.passwordSalt)) {
    return Response.json({ ok: false, error: "Invalid username or password." }, { status: 401 });
  }

  await createPortalSession(user, payload.data.rememberMe);

  return Response.json({
    ok: true,
    redirectTo: user.role === "HR" || user.role === "HR Manager" || user.role === "Administrator" || user.role === "Super Administrator" ? "/hr/dashboard" : "/applicant/dashboard"
  });
}
