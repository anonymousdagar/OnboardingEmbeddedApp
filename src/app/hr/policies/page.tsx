import { connection } from "next/server";
import { AppShell } from "@/components/common/AppShell";
import { PageHeader } from "@/components/common/PageHeader";
import { StatusBadge } from "@/components/common/StatusBadge";
import { Button } from "@/components/ui/button";
import { getRepositoryFactory } from "@/repositories/factory";

export default async function HrPoliciesPage() {
  await connection();
  const repositories = getRepositoryFactory();
  const policies = await repositories.policies.listAll();

  return (
    <AppShell>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <PageHeader title="Policies" description="Manage policy metadata, versions, mandatory flags, and publication status." />
        <Button type="button">Create Policy</Button>
      </div>
      <section className="grid gap-4 md:grid-cols-2">
        {policies.map((policy) => (
          <article key={policy.policyId} className="rounded-lg border bg-white p-4 shadow-sm">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="font-semibold">{policy.policyName}</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  {policy.category} - Version {policy.version}
                </p>
              </div>
              <StatusBadge status={policy.status} />
            </div>
            <p className="mt-3 text-sm leading-6 text-muted-foreground">{policy.description}</p>
            <p className="mt-3 text-xs font-semibold text-muted-foreground">{policy.mandatory ? "Mandatory" : "Optional"}</p>
          </article>
        ))}
      </section>
    </AppShell>
  );
}
