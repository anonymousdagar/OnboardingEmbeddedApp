import { CheckCircle2, Circle } from "lucide-react";
import type { OnboardingChecklistItem } from "@/types/onboarding";

export function Checklist({ items }: { items: OnboardingChecklistItem[] }) {
  const completed = items.filter((item) => item.completed).length;

  return (
    <section className="rounded-lg border bg-white p-4 shadow-sm">
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-semibold">Onboarding checklist</h2>
        <span className="rounded-full bg-muted px-3 py-1 text-xs font-semibold text-muted-foreground">
          {completed} of {items.length}
        </span>
      </div>
      <ol className="mt-4 space-y-3">
        {items.map((item) => {
          const Icon = item.completed ? CheckCircle2 : Circle;
          return (
            <li key={item.label} className="flex items-center gap-3 text-sm">
              <Icon className={item.completed ? "h-5 w-5 text-secondary" : "h-5 w-5 text-muted-foreground"} />
              <span className={item.completed ? "font-medium" : "text-muted-foreground"}>{item.label}</span>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

