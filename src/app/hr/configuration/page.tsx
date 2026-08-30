import { connection } from "next/server";
import { AppShell } from "@/components/common/AppShell";
import { PageHeader } from "@/components/common/PageHeader";
import { getRepositoryFactory } from "@/repositories/factory";

export default async function HrConfigurationPage() {
  await connection();
  const repositories = getRepositoryFactory();
  const departments = await repositories.configuration.listDepartments();

  return (
    <AppShell>
      <PageHeader title="Configuration" description="Configuration values used by employee onboarding forms and HR review surfaces." />
      <section className="grid gap-4 md:grid-cols-2">
        <ConfigList title="Departments" values={departments} />
      </section>
    </AppShell>
  );
}

function ConfigList({ title, values }: { title: string; values: string[] }) {
  return (
    <section className="rounded-lg border bg-white p-4 shadow-sm">
      <h2 className="font-semibold">{title}</h2>
      <div className="mt-4 flex flex-wrap gap-2">
        {values.map((value) => (
          <span key={value} className="rounded-full bg-muted px-3 py-1 text-sm text-muted-foreground">
            {value}
          </span>
        ))}
      </div>
    </section>
  );
}
