import { useState, type FormEvent } from "react";
import { Link, useLocation } from "react-router";
import {
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  LifeBuoy,
  LockKeyhole,
  Mail,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type Mode = "login" | "forgot" | "reset";

export function PlatformPage({ mode = "login" }: { mode?: Mode }) {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [message, setMessage] = useState("");
  const location = useLocation();
  const token = new URLSearchParams(location.search).get("token");
  const tokenValid = !!token && /^[a-f0-9]{64}$/.test(token);
  const isLogin = mode === "login";
  const isForgot = mode === "forgot";
  const title = isLogin
    ? "Đăng nhập"
    : isForgot
      ? "Quên mật khẩu?"
      : "Tạo mật khẩu mới";
  const description = isLogin
    ? "Chào mừng bạn quay trở lại! Vui lòng nhập thông tin để tiếp tục."
    : isForgot
      ? "Nhập email tài khoản của bạn, chúng tôi sẽ gửi hướng dẫn đặt lại mật khẩu."
      : "Tạo mật khẩu mới để tiếp tục truy cập tài khoản của bạn.";

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (mode === "reset" && !tokenValid) {
      setMessage(
        "Liên kết đặt lại mật khẩu không hợp lệ. Vui lòng yêu cầu liên kết mới.",
      );
      return;
    }
    if (mode === "reset" && password !== confirm) {
      setMessage("Mật khẩu xác nhận chưa khớp. Vui lòng thử lại.");
      return;
    }
    setMessage(
      "Giao diện đang được hoàn thiện. Chức năng này chưa kết nối với hệ thống.",
    );
  }

  return (
    <main className="auth-layout">
      <section className="auth-main">
        <div className="auth-header"><Brand /></div>
        <div className="auth-content">
          <div className="form-icon">
            {isForgot ? <Mail size={22} /> : <LockKeyhole size={22} />}
          </div>
          <div className="form-heading">
            <div className="eyebrow">
              {isLogin ? "CHÀO MỪNG TRỞ LẠI" : "KHÔI PHỤC TÀI KHOẢN"}
            </div>
            <h2>{title}</h2>
            <p>{description}</p>
          </div>
          <form onSubmit={submit}>
            {mode !== "reset" && (
              <div className="field">
                <label htmlFor="email">Địa chỉ email</label>
                <Input
                  id="email"
                  type="email"
                  autoComplete="username"
                  placeholder="ten@congty.com"
                  required
                />
              </div>
            )}
            {!isForgot && (
              <div className="field">
                <div className="field-heading">
                  <label htmlFor="password">
                    {isLogin ? "Mật khẩu" : "Mật khẩu mới"}
                  </label>
                  {isLogin && <Link to="/forgot-password">Quên mật khẩu?</Link>}
                </div>
                <div className="password-wrap">
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete={isLogin ? "current-password" : "new-password"}
                    placeholder={
                      isLogin ? "Nhập mật khẩu của bạn" : "Nhập mật khẩu mới"
                    }
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    minLength={isLogin ? undefined : 12}
                    maxLength={isLogin ? undefined : 128}
                    required
                  />
                  <button
                    className="reveal"
                    type="button"
                    aria-label={showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
                {mode === "reset" && (
                  <p className="field-hint">
                    Mật khẩu cần có từ 12 đến 128 ký tự.
                  </p>
                )}
              </div>
            )}
            {mode === "reset" && (
              <div className="field">
                <label htmlFor="confirm">Xác nhận mật khẩu mới</label>
                <div className="password-wrap">
                  <Input
                    id="confirm"
                    type={showConfirm ? "text" : "password"}
                    autoComplete="new-password"
                    placeholder="Nhập lại mật khẩu mới"
                    value={confirm}
                    onChange={(e) => setConfirm(e.target.value)}
                    required
                  />
                  <button
                    className="reveal"
                    type="button"
                    aria-label={
                      showConfirm
                        ? "Ẩn mật khẩu xác nhận"
                        : "Hiện mật khẩu xác nhận"
                    }
                    onClick={() => setShowConfirm(!showConfirm)}
                  >
                    {showConfirm ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>
            )}
            {mode === "reset" && !tokenValid && (
              <p className="form-message" role="status">
                Liên kết đặt lại mật khẩu không hợp lệ. Vui lòng yêu cầu liên
                kết mới.
              </p>
            )}
            {message && (
              <p className="form-message" role="status">
                {message}
              </p>
            )}
            <Button className="submit-button" type="submit">
              {isLogin
                ? "Đăng nhập"
                : isForgot
                  ? "Gửi liên kết đặt lại"
                  : "Đặt lại mật khẩu"}
              <ArrowRight size={18} />
            </Button>
          </form>
          {!isLogin && (
            <Link className="back-link" to="/login">
              <ArrowLeft size={16} /> Quay lại đăng nhập
            </Link>
          )}
        </div>
        <div className="main-footer">? {new Date().getFullYear()} Helpcenter ? Super Admin</div>
      </section>
    </main>
  );
}
function Brand() {
  return (
    <Link to="/login" className="brand">
      <span className="brand-mark">
        <LifeBuoy size={23} />
      </span>
      <span>
        helpcenter<small>SUPER ADMIN</small>
      </span>
    </Link>
  );
}
