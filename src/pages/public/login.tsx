import { Navigate } from "react-router";
import { useAuth } from "@/features/auth/hooks/use-auth";
import { LoginForm } from "@/features/login/components/login-form";

export function LoginPage() {
  const { user } = useAuth();

  if (user?.role === "SUPERADMIN") {
    return <Navigate to="/admin" replace />;
  }

  return <LoginForm />;
}
