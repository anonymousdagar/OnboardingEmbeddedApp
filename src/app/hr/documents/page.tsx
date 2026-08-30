import { connection } from "next/server";
import { AppShell } from "@/components/common/AppShell";
import { PageHeader } from "@/components/common/PageHeader";
import { DocumentCard } from "@/components/onboarding/DocumentCard";
import { getRepositoryFactory } from "@/repositories/factory";

export default async function HrDocumentsPage() {
  await connection();
  const repositories = getRepositoryFactory();
  const applications = await repositories.onboarding.listRecent();
  const documents = (await Promise.all(applications.map((application) => repositories.documents.listByOnboardingId(application.onboardingId)))).flat();

  return (
    <AppShell>
      <PageHeader title="Documents" description="Review uploaded onboarding documents and verification status." />
      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {documents.length === 0 ? <p className="text-sm text-muted-foreground">No documents uploaded.</p> : documents.map((document) => <DocumentCard key={document.documentId} document={document} />)}
      </section>
    </AppShell>
  );
}
