import { toastApiError } from "@/shared/errors/toast-api-error";
import { useState, type FormEvent } from "react";
import { loginService } from "../services/login.service";

export function useForgotPassword() {
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitting) return;
    setMessage("");
    setIsSubmitting(true);
    try {
      const email = new FormData(event.currentTarget).get("email");
      if (typeof email !== "string") return;
      const response = await loginService.forgotPassword({ email });
      setMessage(response.message);
    } catch (error) {
      toastApiError(error);
    } finally {
      setIsSubmitting(false);
    }
  }

  return { message, submit, isSubmitting };
}
