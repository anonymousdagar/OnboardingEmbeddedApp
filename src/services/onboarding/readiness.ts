import type { Policy, PolicyAcceptance } from "@/types/policies";
import type { TrainingModule, TrainingProgress } from "@/types/training";

export type ReadinessInput = {
  policies: Policy[];
  acceptances: PolicyAcceptance[];
  trainingModules: TrainingModule[];
  trainingProgress: TrainingProgress[];
  documentsVerified: boolean;
};

export type ReadinessResult = {
  ready: boolean;
  missing: string[];
};

export function evaluateFinalApprovalReadiness(input: ReadinessInput): ReadinessResult {
  const missing: string[] = [];

  for (const policy of input.policies.filter((item) => item.mandatory && item.status === "Published")) {
    const accepted = input.acceptances.some((acceptance) => acceptance.policyId === policy.policyId && acceptance.policyVersion === policy.version);
    if (!accepted) {
      missing.push(`Policy: ${policy.policyName}`);
    }
  }

  for (const module of input.trainingModules.filter((item) => item.mandatory && item.status === "Published")) {
    const progress = input.trainingProgress.find((item) => item.trainingId === module.trainingId);
    if (!progress || progress.status !== "Completed") {
      missing.push(`Training: ${module.title}`);
      continue;
    }
    if (module.quizRequired && !progress.quizPassed) {
      missing.push(`Quiz: ${module.title}`);
    }
  }

  if (!input.documentsVerified) {
    missing.push("Documents verified");
  }

  return {
    ready: missing.length === 0,
    missing
  };
}

