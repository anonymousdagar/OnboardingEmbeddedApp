import type { TrainingRepository } from "@/repositories/interfaces/TrainingRepository";
import { mockQuizAttempts, mockQuizQuestions, mockTrainingModules, mockTrainingProgress } from "@/repositories/mock/data";

export class MockTrainingRepository implements TrainingRepository {
  async listPublished() {
    return mockTrainingModules.filter((module) => module.status === "Published").sort((a, b) => a.displayOrder - b.displayOrder);
  }

  async listProgress(onboardingId: string) {
    return mockTrainingProgress.filter((progress) => progress.onboardingId === onboardingId);
  }

  async listQuizQuestions(trainingId: string) {
    return mockQuizQuestions.filter((question) => question.trainingId === trainingId);
  }

  async listQuizAttempts(onboardingId: string, trainingId: string) {
    return mockQuizAttempts.filter((attempt) => attempt.onboardingId === onboardingId && attempt.trainingId === trainingId);
  }
}

