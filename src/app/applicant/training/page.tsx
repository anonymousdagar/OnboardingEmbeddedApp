import { connection } from "next/server";
import { PageHeader } from "@/components/common/PageHeader";
import { TrainingCard } from "@/components/training/TrainingCard";
import { Quiz } from "@/components/training/Quiz";
import { getRepositoryFactory } from "@/repositories/factory";
import { requirePortalRole } from "@/services/auth/session";

export default async function ApplicantTrainingPage() {
  await connection();
  await requirePortalRole(["Applicant", "Employee"]);
  const repositories = getRepositoryFactory();
  const [modules, progress, questions] = await Promise.all([
    repositories.training.listPublished(),
    repositories.training.listProgress("EMP-2026-00002"),
    repositories.training.listQuizQuestions("TRN-SEC")
  ]);

  return (
    <main className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      <PageHeader title="Training" description="Complete assigned onboarding training. Modules are not completed merely by opening the page." />
      <section className="grid gap-4 md:grid-cols-2">
        {modules.map((module) => (
          <TrainingCard key={module.trainingId} module={module} progress={progress.find((item) => item.trainingId === module.trainingId)} />
        ))}
      </section>
      <Quiz questions={questions} />
    </main>
  );
}
