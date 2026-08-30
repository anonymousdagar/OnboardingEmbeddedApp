import Link from "next/link";
import { StatusBadge } from "@/components/common/StatusBadge";
import { Button } from "@/components/ui/button";
import type { OnboardingRequest } from "@/types/onboarding";

export function ApplicationTable({ applications }: { applications: OnboardingRequest[] }) {
  return (
    <section className="overflow-hidden rounded-lg border bg-white shadow-sm">
      <div className="border-b p-4">
        <input className="h-11 w-full rounded-md border px-3 text-sm sm:max-w-sm" placeholder="Search by application number, email, status" />
      </div>
      <div className="hidden md:block">
        <table className="w-full text-left text-sm">
          <thead className="bg-muted text-muted-foreground">
            <tr>
              <th className="px-4 py-3 font-medium">Application</th>
              <th className="px-4 py-3 font-medium">Applicant</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 font-medium">Updated</th>
              <th className="px-4 py-3 font-medium">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {applications.map((application) => (
              <tr key={application.onboardingId}>
                <td className="px-4 py-3 font-semibold">{application.onboardingId}</td>
                <td className="px-4 py-3 text-muted-foreground">{application.ownerEmail}</td>
                <td className="px-4 py-3">
                  <StatusBadge status={application.status} />
                </td>
                <td className="px-4 py-3 text-muted-foreground">{formatDate(application.lastUpdated)}</td>
                <td className="px-4 py-3">
                  <Button asChild size="sm" variant="outline">
                    <Link href={`/hr/applications/${application.onboardingId}`}>Review</Link>
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="grid gap-3 p-4 md:hidden">
        {applications.map((application) => (
          <article key={application.onboardingId} className="rounded-md border p-3">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="font-semibold">{application.onboardingId}</h2>
                <p className="mt-1 text-sm text-muted-foreground">{application.ownerEmail}</p>
              </div>
              <StatusBadge status={application.status} />
            </div>
            <Button asChild className="mt-4 w-full" size="sm" variant="outline">
              <Link href={`/hr/applications/${application.onboardingId}`}>Review</Link>
            </Button>
          </article>
        ))}
      </div>
    </section>
  );
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en", { dateStyle: "medium" }).format(new Date(value));
}

