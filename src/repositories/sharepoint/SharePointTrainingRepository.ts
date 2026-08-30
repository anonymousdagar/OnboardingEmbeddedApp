import { getSharePointConfig } from "@/config/sharepoint";
import type { TrainingRepository } from "@/repositories/interfaces/TrainingRepository";
import { mapQuizAttempt, mapQuizQuestion, mapTrainingModule, mapTrainingProgress } from "@/repositories/sharepoint/mappers";
import { sharePointListClient } from "@/services/graph/sharePointLists";

export class SharePointTrainingRepository implements TrainingRepository {
  private readonly lists = getSharePointConfig().lists;

  async listPublished() {
    const items = await sharePointListClient.listItems<Record<string, unknown>>(this.lists.trainingModules);
    return items.map((item) => mapTrainingModule(item.fields)).filter((item) => item.status === "Published").sort((a, b) => a.displayOrder - b.displayOrder);
  }

  async listProgress(onboardingId: string) {
    const items = await sharePointListClient.listItems<Record<string, unknown>>(this.lists.trainingProgress);
    return items.map((item) => mapTrainingProgress(item.fields)).filter((item) => item.onboardingId === onboardingId);
  }

  async listQuizQuestions(trainingId: string) {
    const items = await sharePointListClient.listItems<Record<string, unknown>>(this.lists.quizQuestions);
    return items.map((item) => mapQuizQuestion(item.fields)).filter((item) => item.trainingId === trainingId);
  }

  async listQuizAttempts(onboardingId: string, trainingId: string) {
    const items = await sharePointListClient.listItems<Record<string, unknown>>(this.lists.quizAttempts);
    return items.map((item) => mapQuizAttempt(item.fields)).filter((item) => item.onboardingId === onboardingId && item.trainingId === trainingId);
  }
}

