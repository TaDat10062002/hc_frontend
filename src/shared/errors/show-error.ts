import axios from "axios";
import { toast } from "sonner";
import { getErrorMessage } from "./get-error-message";

export function showError(error: unknown): void {
  if (axios.isCancel(error)) return;
  toast.error(getErrorMessage(error));
}
