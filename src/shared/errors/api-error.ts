export class ApiError extends Error {
  constructor(
    public code: string,
    public status?: number,
    public details?: Record<string, string[]>,
    message?: string,
  ) {
    super(message ?? code);
    this.name = "ApiError";
  }
}

export const isApiError = (error: unknown): error is ApiError =>
  error instanceof ApiError;
