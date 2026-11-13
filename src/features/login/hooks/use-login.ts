import { useState } from "react";
import { useForm } from "react-hook-form";
import type { LoginRequest } from "../types";

export function useLogin() {
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState("");
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginRequest>({
    defaultValues: { email: "", password: "" },
  });

  function submit() {
    setMessage(
      "Giao diện đang được hoàn thiện. Chức năng này chưa kết nối với hệ thống.",
    );
  }

  function togglePassword() {
    setShowPassword(!showPassword);
  }

  return {
    showPassword,
    message,
    submit: handleSubmit(submit),
    togglePassword,
    register,
    errors,
  };
}
