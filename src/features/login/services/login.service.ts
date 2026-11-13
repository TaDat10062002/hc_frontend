import { api } from "@/lib/api";
import type {
  AuthResponse,
  ForgotPasswordRequest,
  LoginRequest,
  ResetPasswordRequest,
} from "../types";

export const loginService = {
  async login(payload: LoginRequest) {
    const { data } = await api.post<AuthResponse>("/auth/login", payload);
    return data;
  },
  async forgotPassword(payload: ForgotPasswordRequest) {
    const { data } = await api.post<AuthResponse>(
      "/auth/forgot-password",
      payload,
    );
    return data;
  },
  async resetPassword(payload: ResetPasswordRequest) {
    const { data } = await api.post<AuthResponse>(
      "/auth/reset-password",
      payload,
    );
    return data;
  },
};
