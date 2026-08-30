import type { QuizAttempt, QuizQuestion, TrainingModule, TrainingProgress } from "@/types/training";

export interface TrainingRepository {
  listPublished(): Promise<TrainingModule[]>;
  listProgress(onboardingId: string): Promise<TrainingProgress[]>;
  listQuizQuestions(trainingId: string): Promise<QuizQuestion[]>;
  listQuizAttempts(onboardingId: string, trainingId: string): Promise<QuizAttempt[]>;
}
