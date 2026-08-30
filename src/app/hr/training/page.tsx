import { connection } from "next/server";
import { AppShell } from "@/components/common/AppShell";
import { PageHeader } from "@/components/common/PageHeader";
import { StatusBadge } from "@/components/common/StatusBadge";
import { Button } from "@/components/ui/button";
import { getRepositoryFactory } from "@/repositories/factory";

export default async function HrTrainingPage() {
  await connection();
  const repositories = getRepositoryFactory();
  const modules = await repositories.training.listPublished();

  return (
    <AppShell>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <PageHeader title="Training" description="Manage onboarding training modules, completion criteria, quizzes, and required assignments." />
        <Button type="button">Create Training</Button>
      </div>
      <section className="grid gap-4 md:grid-cols-2">
        {modules.map((module) => (
          <article key={module.trainingId} className="rounded-lg border bg-white p-4 shadow-sm">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="font-semibold">{module.title}</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  {module.category} - {module.durationMinutes} min
                </p>
              </div>
              <StatusBadge status={module.status} />
            </div>
            <p className="mt-3 text-sm leading-6 text-muted-foreground">{module.description}</p>
            <p className="mt-3 text-xs font-semibold text-muted-foreground">{module.quizRequired ? "Quiz required" : "No quiz required"}</p>
          </article>
        ))}
      </section>
    </AppShell>
  );
}
