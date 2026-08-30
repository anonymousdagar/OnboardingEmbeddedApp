"use client";

import { useState } from "react";
import { PlayCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { TrainingModule, TrainingProgress } from "@/types/training";

export function TrainingCard({ module, progress }: { module: TrainingModule; progress?: TrainingProgress }) {
  const [watchPercent, setWatchPercent] = useState(progress?.watchPercent ?? 0);
  const complete = watchPercent >= 80 || progress?.status === "Completed";

  return (
    <article className="rounded-lg border bg-white p-4 shadow-sm">
      <div className="flex items-start gap-3">
        <PlayCircle className="mt-1 h-6 w-6 shrink-0 text-primary" />
        <div>
          <h3 className="font-semibold">{module.title}</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            {module.durationMinutes} min - {module.category} - {module.quizRequired ? "Quiz required" : "Confirmation"}
          </p>
          <p className="mt-3 text-sm leading-6 text-muted-foreground">{module.description}</p>
        </div>
      </div>
      <div className="mt-4">
        <div className="flex items-center justify-between text-sm">
          <span>Progress</span>
          <span className="font-semibold">{watchPercent}%</span>
        </div>
        <input className="mt-2 w-full" type="range" min="0" max="100" value={watchPercent} onChange={(event) => setWatchPercent(Number(event.target.value))} />
      </div>
      <Button className="mt-4 w-full" type="button" disabled={!complete}>
        {complete ? "Mark Complete" : "Watch 80% to complete"}
      </Button>
    </article>
  );
}
