import { Link } from "react-router";
import { ArrowRight, Eye, EyeOff, LifeBuoy, LockKeyhole } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { LoginViewProps } from "../types";

export function LoginForm({
  showPassword,
  message,
  onSubmit,
  onTogglePassword,
  register,
  errors,
}: LoginViewProps) {
  return (
    <main className="auth-layout">
      <section className="auth-main">
        <div className="auth-header">
          <Link to="/login" className="brand">
            <span className="brand-mark">
              <LifeBuoy size={23} />
            </span>
            <span>
              helpcenter<small>SUPER ADMIN</small>
            </span>
          </Link>
        </div>
        <div className="auth-content">
          <div className="form-icon">
            <LockKeyhole size={22} />
          </div>
          <div className="form-heading">
            <div className="eyebrow">QUẢN TRỊ HỆ THỐNG</div>
            <h2>Đăng nhập</h2>
            <p>Đăng nhập bằng tài khoản quản trị hệ thống của bạn.</p>
          </div>
          <form onSubmit={onSubmit} noValidate>
            <div className="field">
              <label htmlFor="email">Địa chỉ email</label>
              <Input
                id="email"
                type="email"
                autoComplete="username"
                placeholder="ten@congty.com"
                aria-invalid={!!errors.email}
                aria-describedby={errors.email ? "email-error" : undefined}
                {...register("email", {
                  required: "Vui lòng nhập email.",
                  pattern: {
                    value: /^[a-zA-Z0-9!#$%&'*+/=?^_`{|}~-]+(?:\.[a-zA-Z0-9!#$%&'*+/=?^_`{|}~-]+)*@[a-zA-Z0-9](?:[a-zA-Z0-9-]*[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]*[a-zA-Z0-9])?)+$/,
                    message: "Email không hợp lệ.",
                  },
                })}
              />
              {errors.email && (
                <p id="email-error" className="field-error" role="alert">
                  {errors.email.message}
                </p>
              )}
            </div>
            <div className="field">
              <div className="field-heading">
                <label htmlFor="password">Mật khẩu</label>
                <Link to="/forgot-password">Quên mật khẩu?</Link>
              </div>
              <div className="password-wrap">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  placeholder="Nhập mật khẩu của bạn"
                  aria-invalid={!!errors.password}
                  aria-describedby={
                    errors.password ? "password-error" : undefined
                  }
                  {...register("password", {
                    required: "Vui lòng nhập mật khẩu.",
                    pattern: {
                      value: /^(?=.*[1-9])(?=.*[A-Z])(?=.*[a-z])(?=.*[^A-Za-z0-9\s]).+$/,
                      message: "Mật khẩu phải có chữ số từ 1–9, chữ hoa, chữ thường và ký tự đặc biệt.",
                    },
                  })}
                />
                <button
                  className="reveal"
                  type="button"
                  aria-label={showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
                  onClick={onTogglePassword}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {errors.password && (
                <p id="password-error" className="field-error" role="alert">
                  {errors.password.message}
                </p>
              )}
            </div>
            {message && (
              <p className="form-message" role="status">
                {message}
              </p>
            )}
            <Button className="submit-button" type="submit">
              Đăng nhập <ArrowRight size={18} />
            </Button>
          </form>
        </div>
        <div className="main-footer">
          &copy; {new Date().getFullYear()} Helpcenter · Super Admin
        </div>
      </section>
    </main>
  );
}
