import { AppRouter } from "@/router";
import { Toaster } from "sonner";
import { AuthProvider } from "@/features/auth/providers/auth-provider";

export function App() {
  return (
    <>
      <AuthProvider>
        <AppRouter />
      </AuthProvider>
      <Toaster richColors position="top-right" />
    </>
  );
}
