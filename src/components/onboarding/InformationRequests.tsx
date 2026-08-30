import { AlertCircle } from "lucide-react";
import { StatusBadge } from "@/components/common/StatusBadge";
import type { InformationRequest } from "@/types/onboarding";

export function InformationRequests({ requests }: { requests: InformationRequest[] }) {
  return (
    <section className="rounded-lg border bg-white p-4 shadow-sm">
      <h2 className="font-semibold">Requested information</h2>
      <div className="mt-4 space-y-3">
        {requests.length === 0 ? (
          <p className="text-sm text-muted-foreground">No additional information is requested right now.</p>
        ) : (
          requests.map((request) => (
            <article key={request.requestId} className="rounded-md border bg-amber-50 p-3">
              <div className="flex items-start justify-between gap-3">
                <div className="flex gap-3">
                  <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
                  <div>
                    <p className="text-sm font-medium text-amber-950">{request.message}</p>
                    {request.requestedDocumentType ? <p className="mt-1 text-xs text-amber-800">Document: {request.requestedDocumentType}</p> : null}
                  </div>
                </div>
                <StatusBadge status={request.status} />
              </div>
            </article>
          ))
        )}
      </div>
    </section>
  );
}

