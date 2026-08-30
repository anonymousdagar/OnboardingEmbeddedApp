import { CheckCircle2, Circle, CircleDot } from "lucide-react";

type TimelineStep = {
  label: string;
  state: "done" | "current" | "upcoming";
};

export function OnboardingTimeline({ steps }: { steps: TimelineStep[] }) {
  return (
    <ol className="space-y-4">
      {steps.map((step) => {
        const Icon = step.state === "done" ? CheckCircle2 : step.state === "current" ? CircleDot : Circle;
        return (
          <li key={step.label} className="flex items-start gap-3">
            <Icon className="mt-0.5 h-5 w-5 text-primary" />
            <span className="text-sm font-medium">{step.label}</span>
          </li>
        );
      })}
    </ol>
  );
}

