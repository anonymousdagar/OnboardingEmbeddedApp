import Link from "next/link";
import { connection } from "next/server";
import { AppShell } from "@/components/common/AppShell";
import { PageHeader } from "@/components/common/PageHeader";
import { Button } from "@/components/ui/button";
import { getRepositoryFactory } from "@/repositories/factory";

export default async function HrApprovalsPage() {
  await connection();
  const repositories = getRepositoryFactory();
  const applications = await repositories.onboarding.listRecent();

  return (
    <AppShell>
      <PageHeader title="Approvals" description="Applications that require review, document verification, or final approval." />
      <section className="grid gap-4 md:grid-cols-2">
        {applications.map((application) => (
          <article key={application.onboardingId} className="rounded-lg border bg-white p-4 shadow-sm">
            <h2 className="font-semibold">{application.onboardingId}</h2>
            <p className="mt-2 text-sm text-muted-foreground">{application.status}</p>
            <Button asChild className="mt-4" variant="outline">
              <Link href={`/hr/applications/${application.onboardingId}`}>Open Review</Link>
            </Button>
          </article>
        ))}
      </section>
    </AppShell>
  );
}
