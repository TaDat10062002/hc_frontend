import { api } from "@/lib/api";
import type { AuthUser, ApiResponse } from "../types";

export const authService = {
  async me() {
    const { data } = await api.get<ApiResponse<AuthUser | null>>("/auth/me");
    return data.data;
  },
  async updateProfile(name: string) {
    const { data } = await api.patch<ApiResponse<{ name: string }>>("/auth/update-profile", { name });
    return data.data;
  },
  async updatePassword(currentPassword: string, newPassword: string) {
    await api.patch("/auth/update-password", { currentPassword, newPassword });
  },
  async logout() {
    await api.post("/auth/logout");
  },
};
