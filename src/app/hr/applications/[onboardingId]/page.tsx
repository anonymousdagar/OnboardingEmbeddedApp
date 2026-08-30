import { notFound } from "next/navigation";
import { connection } from "next/server";
import { AppShell } from "@/components/common/AppShell";
import { PageHeader } from "@/components/common/PageHeader";
import { StatusBadge } from "@/components/common/StatusBadge";
import { DocumentCard } from "@/components/onboarding/DocumentCard";
import { ApprovalPanel } from "@/components/hr/ApprovalPanel";
import { InternalNotes } from "@/components/hr/InternalNotes";
import { getRepositoryFactory } from "@/repositories/factory";

export default async function HrApplicationDetailPage({ params }: { params: Promise<{ onboardingId: string }> }) {
  await connection();
  const { onboardingId } = await params;
  const repositories = getRepositoryFactory();
  const application = await repositories.onboarding.findById(onboardingId);

  if (!application) {
    notFound();
  }

  const [documents, approvals, notes, infoRequests] = await Promise.all([
    repositories.documents.listByOnboardingId(application.onboardingId),
    repositories.approvals.listByOnboardingId(application.onboardingId),
    repositories.approvals.listInternalNotes(application.onboardingId),
    repositories.onboarding.listInformationRequests(application.onboardingId)
  ]);

  return (
    <AppShell>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <PageHeader title={application.onboardingId} description="Employee onboarding review" />
        <StatusBadge status={application.status} />
      </div>

      <section className="grid gap-4 md:grid-cols-3">
        <SummaryCard label="Owner" value={application.ownerEmail} />
        <SummaryCard label="Reviewer" value={application.assignedReviewerEmail ?? "Unassigned"} />
        <SummaryCard label="Last Updated" value={new Intl.DateTimeFormat("en", { dateStyle: "medium" }).format(new Date(application.lastUpdated))} />
      </section>

      <section className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <div className="space-y-6">
          <section className="rounded-lg border bg-white p-4 shadow-sm">
            <h2 className="font-semibold">Overview</h2>
            <dl className="mt-4 grid gap-3 sm:grid-cols-2">
              {Object.entries(application.profileData).map(([key, value]) => (
                <div key={key}>
                  <dt className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{key}</dt>
                  <dd className="mt-1 text-sm">{String(value)}</dd>
                </div>
              ))}
            </dl>
          </section>

          <section className="rounded-lg border bg-white p-4 shadow-sm">
            <h2 className="font-semibold">Documents</h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {documents.length === 0 ? <p className="text-sm text-muted-foreground">No documents uploaded.</p> : documents.map((document) => <DocumentCard key={document.documentId} document={document} />)}
            </div>
          </section>

          <section className="rounded-lg border bg-white p-4 shadow-sm">
            <h2 className="font-semibold">Approval history</h2>
            <div className="mt-4 space-y-3">
              {approvals.map((approval) => (
                <article key={approval.approvalId} className="rounded-md border p-3 text-sm">
                  <p className="font-semibold">{approval.action}</p>
                  <p className="mt-1 text-muted-foreground">
                    {approval.fromStatus} to {approval.toStatus} by {approval.approvedByEmail}
                  </p>
                  {approval.reason ? <p className="mt-2 text-muted-foreground">{approval.reason}</p> : null}
                </article>
              ))}
            </div>
          </section>
        </div>

        <aside className="space-y-6">
          <ApprovalPanel />
          <section className="rounded-lg border bg-white p-4 shadow-sm">
            <h2 className="font-semibold">Information requests</h2>
            <div className="mt-4 space-y-3">
              {infoRequests.length === 0 ? <p className="text-sm text-muted-foreground">No open requests.</p> : infoRequests.map((request) => <p key={request.requestId} className="rounded-md border p-3 text-sm">{request.message}</p>)}
            </div>
          </section>
          <InternalNotes notes={notes} />
        </aside>
      </section>
    </AppShell>
  );
}

function SummaryCard({ label, value }: { label: string; value: string }) {
  return (
    <section className="rounded-lg border bg-white p-4 shadow-sm">
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className="mt-2 break-words font-semibold">{value}</p>
    </section>
  );
}
