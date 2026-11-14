import { createContext } from "react";
import type { LoginRequest } from "@/features/login/types";
import type { AuthUser } from "../types";

export interface AuthContextValue {
  // undefined: đang kiểm tra, null: không có phiên, object: có user.
  user: AuthUser | null | undefined;
  checkFailed: boolean;
  refresh: () => Promise<void>;
  login: (credentials: LoginRequest) => Promise<"allowed" | "denied">;
  updateName: (name: string) => Promise<void>;
  updatePassword: (
    currentPassword: string,
    newPassword: string,
  ) => Promise<void>;
  logout: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextValue | null>(null);
