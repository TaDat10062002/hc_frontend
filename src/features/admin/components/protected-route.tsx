import { Link, Navigate, Outlet } from "react-router";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/features/auth/hooks/use-auth";
import { AuthLoading } from "@/features/auth/components/auth-loading";

export function ProtectedRoute() {
  const { user, checkFailed, refresh } = useAuth();

  if (user === undefined) return <AuthLoading />;

  if (checkFailed)
    return (
      <div className="p-8">
        <p role="alert">
          Không thể kiểm tra phiên đăng nhập. Vui lòng thử lại.
        </p>
        <Button className="mt-4" onClick={() => void refresh()}>
          Thử lại
        </Button>
      </div>
    );

  if (!user) return <Navigate to="/login" replace />;

  if (user.role !== "SUPERADMIN")
    return (
      <div className="p-8">
        <p role="alert">Bạn không có quyền truy cập trang quản trị.</p>
        <Link className="text-emerald-700 underline" to="/login">
          Về trang đăng nhập
        </Link>
      </div>
    );
  return <Outlet />;
}
