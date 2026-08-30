import { connection } from "next/server";
import { AppShell } from "@/components/common/AppShell";
import { PageHeader } from "@/components/common/PageHeader";
import { StatCard } from "@/components/common/StatCard";
import { getRepositoryFactory } from "@/repositories/factory";

export default async function HrDashboardPage() {
  await connection();
  const repositories = getRepositoryFactory();
  const metrics = await repositories.onboarding.getDashboardMetrics();

  return (
    <AppShell>
      <PageHeader title="HR Dashboard" description="Operational view for HR-managed employee onboarding." />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard label="Pending employee applications" value={metrics.pendingEmployees.toString()} description="Submitted or under review" />
        <StatCard label="Policy pending" value={metrics.policyPending.toString()} description="Initial approvals complete" />
        <StatCard label="Ready for final approval" value={metrics.readyForFinalApproval.toString()} description="All prerequisites complete" />
      </div>
    </AppShell>
  );
}
