import type { FormEventHandler } from "react";
import type { FieldErrors, UseFormRegister } from "react-hook-form";

export interface LoginRequest {
  email: string;
  password: string;
}
export interface ForgotPasswordRequest {
  email: string;
}
export interface ResetPasswordRequest {
  token: string;
  newPassword: string;
}
export interface AuthResponse {
  success: true;
  data: null;
  message: string;
}
export interface LoginViewProps {
  showPassword: boolean;
  message: string;
  onSubmit: FormEventHandler<HTMLFormElement>;
  onTogglePassword: () => void;
  register: UseFormRegister<LoginRequest>;
  errors: FieldErrors<LoginRequest>;
}
