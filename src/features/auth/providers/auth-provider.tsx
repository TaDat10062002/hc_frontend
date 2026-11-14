import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { isApiError } from "@/shared/errors/api-error";
import { loginService } from "@/features/login/services/login.service";
import type { AuthUser } from "../types";
import { authService } from "../services/auth.service";
import { AuthContext } from "./auth-context";
import type { LoginRequest } from "@/features/login/types";

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null | undefined>(undefined);
  const [checkFailed, setCheckFailed] = useState(false);
  const requestId = useRef(0);

  const refresh = useCallback(async () => {
    const currentRequest = ++requestId.current;
    setUser(undefined);
    setCheckFailed(false);
    try {
      const identity = await authService.me();
      if (currentRequest !== requestId.current) return;
      setUser(identity ?? null);
    } catch (error) {
      if (currentRequest !== requestId.current) return;
      setUser(null);
      setCheckFailed(!(isApiError(error) && error.status === 401));
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  async function login(credentials: LoginRequest) {
    const currentRequest = ++requestId.current;
    setUser(undefined);
    setCheckFailed(false);
    try {
      await loginService.login(credentials);
      const identity = await authService.me();
      if (currentRequest !== requestId.current) return "denied" as const;

      if (identity?.role !== "SUPERADMIN") {
        setUser(null);
        await logout();
        return "denied" as const;
      }

      setUser(identity);
      return "allowed" as const;
    } catch (error) {
      if (currentRequest === requestId.current) setUser(null);
      throw error;
    }
  }

  async function updateName(name: string) {
    const profile = await authService.updateProfile(name);
    setUser((current) =>
      current ? { ...current, name: profile.name } : current,
    );
  }

  async function updatePassword(currentPassword: string, newPassword: string) {
    await authService.updatePassword(currentPassword, newPassword);
    ++requestId.current;
    setUser(null);
    setCheckFailed(false);
  }

  async function logout() {
    await authService.logout();
    ++requestId.current;
    setUser(null);
    setCheckFailed(false);
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        checkFailed,
        refresh,
        login,
        updateName,
        updatePassword,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
