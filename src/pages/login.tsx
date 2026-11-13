import { useState, type FormEvent } from "react";
import { Link } from "react-router";
import { ArrowRight, Eye, EyeOff, LifeBuoy, LockKeyhole } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function LoginPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState("");

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("Giao diện đang được hoàn thiện. Chức năng này chưa kết nối với hệ thống.");
  }

  return (
    <main className="auth-layout">
      <section className="auth-main">
        <div className="auth-header">
          <Link to="/login" className="brand">
            <span className="brand-mark"><LifeBuoy size={23} /></span>
            <span>helpcenter<small>SUPER ADMIN</small></span>
          </Link>
        </div>
        <div className="auth-content">
          <div className="form-icon"><LockKeyhole size={22} /></div>
          <div className="form-heading">
            <div className="eyebrow">QUẢN TRỊ HỆ THỐNG</div>
            <h2>Đăng nhập</h2>
            <p>Đăng nhập bằng tài khoản quản trị hệ thống của bạn.</p>
          </div>
          <form onSubmit={submit}>
            <div className="field">
              <label htmlFor="email">Địa chỉ email</label>
              <Input id="email" type="email" autoComplete="username" placeholder="ten@congty.com" required />
            </div>
            <div className="field">
              <div className="field-heading">
                <label htmlFor="password">Mật khẩu</label>
                <Link to="/forgot-password">Quên mật khẩu?</Link>
              </div>
              <div className="password-wrap">
                <Input id="password" type={showPassword ? "text" : "password"} autoComplete="current-password" placeholder="Nhập mật khẩu của bạn" required />
                <button className="reveal" type="button" aria-label={showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"} onClick={() => setShowPassword(!showPassword)}>
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>
            {message && <p className="form-message" role="status">{message}</p>}
            <Button className="submit-button" type="submit">Đăng nhập <ArrowRight size={18} /></Button>
          </form>
        </div>
        <div className="main-footer">&copy; {new Date().getFullYear()} Helpcenter · Super Admin</div>
      </section>
    </main>
  );
}
