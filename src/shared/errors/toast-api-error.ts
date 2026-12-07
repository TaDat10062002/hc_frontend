import axios from "axios";
import { toast } from "sonner";
import { getErrorCode } from "./get-error-code";
import { getErrorMessage } from "./messages-by-code";

export function toastApiError(error: unknown): void {
  if (axios.isCancel(error)) return;
  toastErrorMessage(getErrorMessage(getErrorCode(error)));
}

export function toastErrorMessage(message: string): void {
  const modalId = typeof document !== "undefined"
    ? document.querySelector("dialog[open] [data-modal-error-toaster]")?.getAttribute("data-modal-error-toaster")
    : null;
  toast.error(message, modalId ? { toasterId: modalId } : undefined);
}
