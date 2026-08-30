import { AppShell } from "@/components/common/AppShell";
import { PageHeader } from "@/components/common/PageHeader";
import { CreateEmployeeForm } from "@/components/hr/CreateEmployeeForm";

export default function NewEmployeePage() {
  return (
    <AppShell>
      <PageHeader title="Create Employee" description="HR creates a portal-local username and password, then sends onboarding credentials by email." />
      <CreateEmployeeForm />
    </AppShell>
  );
}
