import { BrowserRouter, Navigate, Route, Routes } from "react-router";
import { AdminLayout } from "@/features/admin/components/admin-layout";
import { ProtectedRoute } from "@/features/admin/components/protected-route";
import { AdminPage } from "@/pages/admin/index";
import { PackagesPage } from "@/pages/admin/packages";
import { TenantsPage } from "@/pages/admin/tenants";
import { RolesPage } from "@/pages/admin/roles";
import { UsersPage } from "@/pages/admin/users";
import { TenantRegistrationsPage } from "@/pages/admin/tenant-registrations";
import { ForgotPasswordPage } from "@/pages/public/forgot-password";
import { LoginPage } from "@/pages/public/login";
import { NotFoundPage } from "@/pages/public/not-found-page";
import { ResetPasswordPage } from "@/pages/public/reset-password";

export function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Trang công khai: không cần kiểm tra phiên đăng nhập. */}
        <Route>
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />
        </Route>

        {/* Kiểm tra session và role trước khi hiển thị toàn bộ khu vực admin. */}
        <Route element={<ProtectedRoute />}>
          <Route element={<AdminLayout />}>
            <Route path="/admin" element={<AdminPage />} />
            <Route path="/packages" element={<PackagesPage />} />
            <Route path="/tenants" element={<TenantsPage />} />
            <Route path="/users" element={<UsersPage />} />
            <Route path="/roles" element={<RolesPage />} />
            <Route path="/tenant-registrations" element={<TenantRegistrationsPage />} />
          </Route>
        </Route>

        {/* Đường dẫn không khớp với route nào ở trên. */}
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  );
}
