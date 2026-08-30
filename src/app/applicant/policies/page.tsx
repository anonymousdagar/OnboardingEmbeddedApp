import { connection } from "next/server";
import { PageHeader } from "@/components/common/PageHeader";
import { PolicyCard } from "@/components/policies/PolicyCard";
import { getRepositoryFactory } from "@/repositories/factory";
import { requirePortalRole } from "@/services/auth/session";

export default async function ApplicantPoliciesPage() {
  await connection();
  await requirePortalRole(["Applicant", "Employee"]);
  const repositories = getRepositoryFactory();
  const [policies, acceptances] = await Promise.all([
    repositories.policies.listPublished(),
    repositories.policies.listAcceptances("EMP-2026-00002")
  ]);

  return (
    <main className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      <PageHeader title="Policies" description="Policies unlock after initial approval. Accept each mandatory policy to continue onboarding." />
      <section className="grid gap-4 md:grid-cols-2">
        {policies.map((policy) => (
          <PolicyCard key={policy.policyId} policy={policy} accepted={acceptances.some((acceptance) => acceptance.policyId === policy.policyId && acceptance.policyVersion === policy.version)} />
        ))}
      </section>
    </main>
  );
}
