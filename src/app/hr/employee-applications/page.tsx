import Link from "next/link";
import { connection } from "next/server";
import { AppShell } from "@/components/common/AppShell";
import { PageHeader } from "@/components/common/PageHeader";
import { ApplicationTable } from "@/components/hr/ApplicationTable";
import { Button } from "@/components/ui/button";
import { getRepositoryFactory } from "@/repositories/factory";

export default async function EmployeeApplicationsPage() {
  await connection();
  const repositories = getRepositoryFactory();
  const applications = await repositories.onboarding.listByEntityType("Employee");

  return (
    <AppShell>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <PageHeader title="Employee Applications" description="Review submitted employee onboarding requests, requested information, and approval status." />
        <Button asChild>
          <Link href="/hr/employees/new">Create Employee</Link>
        </Button>
      </div>
      <ApplicationTable applications={applications} />
    </AppShell>
  );
}
