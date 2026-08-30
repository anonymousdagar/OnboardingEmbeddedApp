import Link from "next/link";
import { LockKeyhole, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/common/PageHeader";
import { StatCard } from "@/components/common/StatCard";
import { StatusBadge } from "@/components/common/StatusBadge";
import { Checklist } from "@/components/onboarding/Checklist";
import { DocumentCard } from "@/components/onboarding/DocumentCard";
import { InformationRequests } from "@/components/onboarding/InformationRequests";
import { OnboardingTimeline } from "@/components/onboarding/OnboardingTimeline";
import { NotificationCenter } from "@/components/notifications/NotificationCenter";
import { forbidden } from "@/lib/errors";
import { getRepositoryFactory } from "@/repositories/factory";
import { requirePortalRole } from "@/services/auth/session";
import { canViewOnboarding } from "@/services/authorization/policies";
import type { OnboardingRequest } from "@/types/onboarding";

type TimelineState = "done" | "current" | "upcoming";

export async function ApplicantDashboard({ persona }: { persona: "applicant" | "client" }) {
  const principal = await requirePortalRole(["Applicant", "Employee"]);
  const repositories = getRepositoryFactory();
  const requests = await repositories.onboarding.findByOwnerExternalUserId(principal.externalUserId ?? "");
  const onboarding = requests[0];

  if (!onboarding) {
    return <EmptyDashboard />;
  }

  if (!canViewOnboarding(principal, onboarding)) {
    throw forbidden("You cannot view this onboarding request.");
  }

  const [documents, infoRequests, notifications, checklist] = await Promise.all([
    repositories.documents.listByOnboardingId(onboarding.onboardingId),
    repositories.onboarding.listInformationRequests(onboarding.onboardingId),
    repositories.onboarding.listApplicantNotifications(onboarding.onboardingId),
    repositories.onboarding.listChecklist(onboarding.onboardingId)
  ]);

  const submittedDate = onboarding.submittedDate ? formatDate(onboarding.submittedDate) : "Not submitted";
  const showLockedActivities = !["INITIAL_APPROVED", "POLICY_PENDING", "TRAINING_PENDING", "DOCUMENT_VERIFICATION", "READY_FOR_FINAL_APPROVAL", "APPROVED", "COMPLETED"].includes(onboarding.status);

  return (
    <main className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <PageHeader title={getDashboardTitle(onboarding)} description="Track your onboarding progress, document status, requested information, and notifications." />
        <Button asChild variant="outline">
          <Link href="/employee/onboarding">
            <Upload className="h-4 w-4" /> Update Draft
          </Link>
        </Button>
      </div>

      <section className="grid gap-4 md:grid-cols-4">
        <StatCard label="Application Number" value={onboarding.onboardingId} description={onboarding.entityType} />
        <StatCard label="Submitted" value={submittedDate} description="Submission date" />
        <section className="rounded-lg border bg-white p-4 shadow-sm">
          <p className="text-sm font-medium text-muted-foreground">Current Status</p>
          <div className="mt-4">
            <StatusBadge status={onboarding.status} />
          </div>
          <p className="mt-3 text-sm text-muted-foreground">Last updated {formatDate(onboarding.lastUpdated)}</p>
        </section>
        <StatCard label="Outstanding Actions" value={infoRequests.filter((request) => request.status === "Open").length.toString()} description="Open requests" />
      </section>

      <section className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <div className="space-y-6">
          <section className="rounded-lg border bg-white p-4 shadow-sm">
            <h2 className="font-semibold">Progress timeline</h2>
            <div className="mt-4">
              <OnboardingTimeline steps={timelineFor(onboarding)} />
            </div>
          </section>

          <section className="rounded-lg border bg-white p-4 shadow-sm">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-semibold">Documents</h2>
              <Button asChild size="sm" variant="outline">
                <Link href="/employee/onboarding">Upload</Link>
              </Button>
            </div>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {documents.length === 0 ? <p className="text-sm text-muted-foreground">No documents uploaded yet.</p> : documents.map((document) => <DocumentCard key={document.documentId} document={document} />)}
            </div>
          </section>

          {showLockedActivities ? (
            <section className="rounded-lg border bg-white p-4 shadow-sm">
              <LockKeyhole className="h-6 w-6 text-muted-foreground" />
              <h2 className="mt-3 font-semibold">Policies and training locked</h2>
              <p className="mt-2 text-sm text-muted-foreground">These activities become available after initial approval.</p>
            </section>
          ) : (
            <section className="grid gap-3 sm:grid-cols-2">
              <Button asChild variant="outline">
                <Link href="/applicant/policies">Open Policies</Link>
              </Button>
              <Button asChild variant="outline">
                <Link href="/applicant/training">Open Training</Link>
              </Button>
            </section>
          )}
        </div>

        <aside className="space-y-6">
          <Checklist items={checklist} />
          <InformationRequests requests={infoRequests} />
          <NotificationCenter notifications={notifications} />
        </aside>
      </section>
    </main>
  );
}

function EmptyDashboard() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
      <section className="rounded-lg border bg-white p-6 text-center shadow-sm">
        <h1 className="text-2xl font-semibold">No onboarding request found</h1>
        <p className="mt-3 text-sm text-muted-foreground">Ask HR to create your portal user if you have not received onboarding credentials.</p>
        <Button asChild className="mt-6">
          <Link href="/login">Back to login</Link>
        </Button>
      </section>
    </main>
  );
}

function getDashboardTitle(onboarding: OnboardingRequest) {
  return `Welcome, ${String(onboarding.profileData.firstName ?? "Applicant")}`;
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en", { dateStyle: "medium" }).format(new Date(value));
}

function timelineFor(onboarding: OnboardingRequest) {
  const employeeSteps = ["Registration Submitted", "HR Review", "Policy Acceptance", "Training", "Verification", "Final Approval", "Completed"];
  const currentIndex = employeeCurrentIndex(onboarding.status);
  const steps = employeeSteps;

  return steps.map((label, index) => ({
    label,
    state: (index < currentIndex ? "done" : index === currentIndex ? "current" : "upcoming") as TimelineState
  }));
}

function employeeCurrentIndex(status: string) {
  const map: Record<string, number> = {
    SUBMITTED: 1,
    UNDER_REVIEW: 1,
    INFORMATION_REQUIRED: 1,
    INITIAL_APPROVED: 2,
    POLICY_PENDING: 2,
    TRAINING_PENDING: 3,
    DOCUMENT_VERIFICATION: 4,
    READY_FOR_FINAL_APPROVAL: 5,
    APPROVED: 5,
    COMPLETED: 6
  };
  return map[status] ?? 0;
}
