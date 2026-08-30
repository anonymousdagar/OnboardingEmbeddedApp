import { createHmac, randomUUID, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { AppRole, SessionPrincipal } from "@/types/auth";
import type { PortalUser } from "@/types/portalUsers";

const cookieName = "eos_portal_session";
const maxAgeSeconds = 60 * 60 * 8;

type SessionPayload = {
  sid: string;
  userId: string;
  username: string;
  email: string;
  displayName: string;
  role: AppRole;
  exp: number;
};

export async function createPortalSession(user: PortalUser, rememberMe = false) {
  const exp = Date.now() + (rememberMe ? 60 * 60 * 24 * 14 : maxAgeSeconds) * 1000;
  const payload: SessionPayload = {
    sid: randomUUID(),
    userId: user.userId,
    username: user.username,
    email: user.email,
    displayName: user.displayName,
    role: user.role,
    exp
  };

  const token = signPayload(payload);
  const cookieStore = await cookies();
  cookieStore.set(cookieName, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: Math.floor((exp - Date.now()) / 1000)
  });
}

export async function clearPortalSession() {
  const cookieStore = await cookies();
  cookieStore.set(cookieName, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0
  });
}

export async function getCurrentPortalSession() {
  const cookieStore = await cookies();
  const token = cookieStore.get(cookieName)?.value;
  if (!token) {
    return null;
  }

  const payload = verifyToken(token);
  if (!payload || payload.exp < Date.now()) {
    return null;
  }

  return {
    userId: payload.userId,
    externalUserId: payload.userId,
    internalUserId: payload.userId,
    email: payload.email,
    displayName: payload.displayName,
    identityProvider: "portal",
    roles: [payload.role]
  } satisfies SessionPrincipal;
}

export async function requirePortalRole(roles: AppRole[]) {
  const principal = await getCurrentPortalSession();

  if (!principal) {
    redirect("/login");
  }

  if (!principal.roles.some((role) => roles.includes(role))) {
    const foundRole = principal.roles[0] ?? "none";
    redirect(`/unauthorized?role=${encodeURIComponent(foundRole)}&required=${encodeURIComponent(roles.join(","))}`);
  }

  return principal;
}

function signPayload(payload: SessionPayload) {
  const body = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const signature = createSignature(body);
  return `${body}.${signature}`;
}

function verifyToken(token: string) {
  const [body, signature] = token.split(".");
  if (!body || !signature) {
    return null;
  }

  const actual = Buffer.from(createSignature(body));
  const expected = Buffer.from(signature);
  if (actual.length !== expected.length || !timingSafeEqual(actual, expected)) {
    return null;
  }

  try {
    return JSON.parse(Buffer.from(body, "base64url").toString("utf8")) as SessionPayload;
  } catch {
    return null;
  }
}

function createSignature(body: string) {
  return createHmac("sha256", getSessionSecret()).update(body).digest("base64url");
}

function getSessionSecret() {
  const secret = process.env.PORTAL_SESSION_SECRET ?? process.env.ENTRA_CLIENT_SECRET;
  if (!secret) {
    throw new Error("Missing PORTAL_SESSION_SECRET.");
  }
  return secret;
}
