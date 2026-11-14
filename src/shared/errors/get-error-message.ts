import { isApiError } from "./api-error";
import {
  DEFAULT_MESSAGE,
  ERROR_MESSAGES,
  STATUS_MESSAGES,
} from "./error-messages";

export function getErrorMessage(error: unknown): string {
  if (!isApiError(error)) return DEFAULT_MESSAGE;

  return (
    ERROR_MESSAGES[error.code as keyof typeof ERROR_MESSAGES] ??
    (error.status ? STATUS_MESSAGES[error.status] : undefined) ??
    DEFAULT_MESSAGE
  );
}
