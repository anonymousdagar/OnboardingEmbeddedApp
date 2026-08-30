import type { InternalNote } from "@/types/approvals";

export function InternalNotes({ notes }: { notes: InternalNote[] }) {
  return (
    <section className="rounded-lg border bg-white p-4 shadow-sm">
      <h2 className="font-semibold">Internal notes</h2>
      <div className="mt-4 space-y-3">
        {notes.length === 0 ? (
          <p className="text-sm text-muted-foreground">No internal notes yet.</p>
        ) : (
          notes.map((note) => (
            <article key={note.noteId} className="rounded-md border p-3">
              <p className="text-sm">{note.noteBody}</p>
              <p className="mt-2 text-xs text-muted-foreground">
                {note.createdByEmail} - {new Intl.DateTimeFormat("en", { dateStyle: "medium" }).format(new Date(note.createdDate))}
              </p>
            </article>
          ))
        )}
      </div>
    </section>
  );
}
