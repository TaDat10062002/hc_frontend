export class ApiError extends Error {
  constructor(
    public code: string,
    public status?: number,
  ) {
    super(code);
    this.name = "ApiError";
  }
}

export const isApiError = (error: unknown): error is ApiError =>
  error instanceof ApiError;
