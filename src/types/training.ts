export type TrainingModule = {
  trainingId: string;
  title: string;
  description: string;
  videoUrl?: string;
  durationMinutes: number;
  mandatory: boolean;
  category: string;
  displayOrder: number;
  quizRequired: boolean;
  completionCriteria: "Watched80" | "Confirmation" | "Quiz" | "HRConfirmation";
  status: "Draft" | "Published" | "Retired";
};

export type TrainingProgress = {
  progressId: string;
  onboardingId: string;
  trainingId: string;
  status: "Not Started" | "In Progress" | "Completed";
  watchPercent: number;
  userConfirmed: boolean;
  quizPassed?: boolean;
  completedDate?: string;
};

export type QuizQuestion = {
  questionId: string;
  trainingId: string;
  questionType: "Multiple Choice" | "True / False";
  questionText: string;
  options: string[];
  correctAnswer: string;
};

export type QuizAttempt = {
  attemptId: string;
  onboardingId: string;
  trainingId: string;
  score: number;
  passed: boolean;
  attemptedDate: string;
};

