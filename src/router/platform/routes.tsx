import { Navigate, Route, Routes } from "react-router";
import { NotFoundPage } from "@/pages/not-found-page";
import { LoginPage } from "@/pages/login";
import { PlatformPage } from "@/pages/platform/platform-page";
export function PlatformRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/forgot-password" element={<PlatformPage mode="forgot" />} />
      <Route path="/reset-password" element={<PlatformPage mode="reset" />} />
      <Route path="/dashboard" element={<LoginPage />} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}

