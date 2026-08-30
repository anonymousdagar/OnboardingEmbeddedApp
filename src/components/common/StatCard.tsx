export function StatCard({ label, value, description }: { label: string; value: string; description?: string }) {
  return (
    <section className="rounded-lg border bg-white p-4 shadow-sm">
      <p className="text-sm font-medium text-muted-foreground">{label}</p>
      <p className="mt-3 text-3xl font-semibold text-foreground">{value}</p>
      {description ? <p className="mt-2 text-sm text-muted-foreground">{description}</p> : null}
    </section>
  );
}

