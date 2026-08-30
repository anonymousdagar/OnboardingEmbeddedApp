export type AppErrorCode = "VALIDATION" | "UNAUTHORIZED" | "FORBIDDEN" | "NOT_FOUND" | "CONFLICT" | "SERVER";

export class AppError extends Error {
  constructor(
    message: string,
    public readonly code: AppErrorCode,
    public readonly status: number
  ) {
    super(message);
    this.name = "AppError";
  }
}

export const forbidden = (message = "Forbidden") => new AppError(message, "FORBIDDEN", 403);
export const conflict = (message = "Conflict") => new AppError(message, "CONFLICT", 409);

