import { NextResponse } from "next/server";
import { forbidden } from "@/lib/errors";
import { getRepositoryFactory } from "@/repositories/factory";
import { getCurrentPortalSession } from "@/services/auth/session";
import { canViewOnboarding } from "@/services/authorization/policies";

export async function GET(_request: Request, { params }: { params: Promise<{ onboardingId: string }> }) {
  const { onboardingId } = await params;
  const repositories = getRepositoryFactory();
  const onboarding = await repositories.onboarding.findById(onboardingId);

  if (!onboarding) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const principal = await getCurrentPortalSession();
  if (!principal) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  if (!canViewOnboarding(principal, onboarding)) {
    const error = forbidden("You cannot access this onboarding request.");
    return NextResponse.json({ error: error.message }, { status: error.status });
  }

  return NextResponse.json(onboarding);
}
