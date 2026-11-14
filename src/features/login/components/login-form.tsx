import { Link } from "react-router";
import { ArrowRight, Eye, EyeOff, LifeBuoy, LoaderCircle, LockKeyhole } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useLogin } from "../hooks/use-login";

export function LoginForm() {
  const {
    showPassword,
    submit,
    togglePassword,
    emailField,
    passwordField,
    errors,
    isSubmitting,
  } = useLogin();

  return (
    <main className="min-h-screen min-h-dvh bg-[#f7f9f7] text-[#172c2c]">
      <section className="flex min-h-screen min-h-dvh flex-col items-center px-6 pt-8 pb-6 [@media(max-height:650px)]:pt-4 [@media(max-height:650px)]:pb-3">
        <div className="w-full max-w-[1100px]">
          <Link to="/login" className="inline-flex w-fit items-center gap-2.5 text-[21px] leading-none font-[750] tracking-[-0.9px] text-[#143f36] no-underline">
            <span className="grid size-[39px] shrink-0 place-items-center rounded-xl bg-[#176d56] text-white">
              <LifeBuoy size={23} />
            </span>
            <span>
              helpcenter<small className="mt-[5px] block text-[8px] font-[750] tracking-[2px] text-[#6a8e7e]">SUPER ADMIN</small>
            </span>
          </Link>
        </div>
        <div className="m-auto w-full max-w-[420px] py-[30px] [@media(max-height:650px)]:py-[18px]">
          <div className="mb-6 grid size-11 place-items-center rounded-[14px] border border-[#e1f0e6] bg-[#edf7f0] text-[#29835f] [@media(max-height:650px)]:mb-3">
            <LockKeyhole size={22} />
          </div>
          <div>
            <div className="text-[10px] font-extrabold tracking-[1.8px] text-[#4e806c]">QUẢN TRỊ HỆ THỐNG</div>
            <h2 className="mt-3 mb-2.5 text-[30px] leading-[1.2] font-bold tracking-[-1.2px]">Đăng nhập</h2>
            <p className="mb-7 text-sm leading-[1.7] text-[#87948d] [@media(max-height:650px)]:mb-4">Đăng nhập bằng tài khoản quản trị hệ thống của bạn.</p>
          </div>
          <form onSubmit={submit} noValidate>
            <div className="mb-[19px] [@media(max-height:650px)]:mb-3">
              <label className="mb-[9px] block text-xs font-[650] text-[#344c40]" htmlFor="email">Địa chỉ email</label>
              <Input
                className="h-[46px] border-[#dfe9e2] focus-visible:border-[#5caa80] focus-visible:ring-[#5caa80]/20"
                id="email"
                type="email"
                autoComplete="username"
                placeholder="ten@congty.com"
                aria-invalid={!!errors.email}
                aria-describedby={errors.email ? "email-error" : undefined}
                {...emailField}
              />
              {errors.email && (
                <p id="email-error" className="mt-[7px] text-xs text-[#b42318]" role="alert">
                  {errors.email.message}
                </p>
              )}
            </div>
            <div className="mb-[19px] [@media(max-height:650px)]:mb-3">
              <div className="flex items-baseline justify-between gap-3">
                <label className="mb-[9px] block text-xs font-[650] text-[#344c40]" htmlFor="password">Mật khẩu</label>
                <Link to="/forgot-password" className="text-xs font-[650] text-[#28805d]">Quên mật khẩu?</Link>
              </div>
              <div className="relative">
                <Input
                  className="h-[46px] border-[#dfe9e2] focus-visible:border-[#5caa80] focus-visible:ring-[#5caa80]/20 pr-[45px]"
                  id="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  placeholder="Nhập mật khẩu của bạn"
                  aria-invalid={!!errors.password}
                  aria-describedby={
                    errors.password ? "password-error" : undefined
                  }
                  {...passwordField}
                />
                <button
                  className="absolute top-1/2 right-3 -translate-y-1/2 cursor-pointer rounded border-0 bg-transparent p-[5px] text-[#9daea3] focus-visible:outline-2 focus-visible:outline-[#5caa80]"
                  type="button"
                  aria-label={showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
                  onClick={togglePassword}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {errors.password && (
                <p id="password-error" className="mt-[7px] text-xs text-[#b42318]" role="alert">
                  {errors.password.message}
                </p>
              )}
            </div>
            <Button
              className="mt-1 h-[46px] w-full rounded-[9px] bg-[#217a58] font-[650] text-white shadow-[0_5px_12px_#217a5824] hover:bg-[#19694b] focus-visible:ring-[#5caa80] [&_svg]:ml-[5px]"
              type="submit"
              disabled={isSubmitting}
              aria-busy={isSubmitting}
            >
              {isSubmitting ? "Đang đăng nhập..." : "Đăng nhập"}{" "}
              {isSubmitting ? (
                <LoaderCircle
                  size={18}
                  className="motion-safe:animate-spin"
                  aria-hidden="true"
                />
              ) : (
                <ArrowRight size={18} aria-hidden="true" />
              )}
            </Button>
          </form>
        </div>
        <div className="flex justify-between gap-[15px] text-center text-[11px] text-[#91a197]">
          &copy; {new Date().getFullYear()} Helpcenter · Super Admin
        </div>
      </section>
    </main>
  );
}
