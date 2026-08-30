import { FileText } from "lucide-react";
import { StatusBadge } from "@/components/common/StatusBadge";
import type { DocumentMetadata } from "@/types/documents";

export function DocumentCard({ document }: { document: DocumentMetadata }) {
  return (
    <article className="rounded-lg border bg-white p-4 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-3">
          <FileText className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
          <div className="min-w-0">
            <h3 className="truncate text-sm font-semibold">{document.documentType}</h3>
            <p className="mt-1 truncate text-sm text-muted-foreground">{document.sanitizedFilename}</p>
          </div>
        </div>
        <StatusBadge status={document.verificationStatus} />
      </div>
      <p className="mt-4 text-xs text-muted-foreground">Uploaded {new Intl.DateTimeFormat("en", { dateStyle: "medium" }).format(new Date(document.uploadedDate))}</p>
    </article>
  );
}

