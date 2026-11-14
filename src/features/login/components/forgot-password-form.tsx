import { useForgotPassword } from "../hooks/use-forgot-password";
import { Link } from "react-router";
import { ArrowLeft, ArrowRight, LifeBuoy, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function ForgotPasswordForm() {
  const { message, submit, isSubmitting } = useForgotPassword();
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
            <Mail size={22} />
          </div>
          <div>
            <div className="text-[10px] font-extrabold tracking-[1.8px] text-[#4e806c]">KHÔI PHỤC TÀI KHOẢN</div>
            <h2 className="mt-3 mb-2.5 text-[30px] leading-[1.2] font-bold tracking-[-1.2px]">Quên mật khẩu?</h2>
            <p className="mb-7 text-sm leading-[1.7] text-[#87948d] [@media(max-height:650px)]:mb-4">
              Nhập email tài khoản của bạn, chúng tôi sẽ gửi hướng dẫn đặt lại
              mật khẩu.
            </p>
          </div>
          <form onSubmit={submit}>
            <div className="mb-[19px] [@media(max-height:650px)]:mb-3">
              <label className="mb-[9px] block text-xs font-[650] text-[#344c40]" htmlFor="email">Địa chỉ email</label>
              <Input
                className="h-[46px] border-[#dfe9e2] focus-visible:border-[#5caa80] focus-visible:ring-[#5caa80]/20"
                id="email"
                name="email"
                type="email"
                autoComplete="username"
                placeholder="ten@congty.com"
                required
              />
            </div>
            {message && (
              <p className="mb-4 rounded-lg bg-[#f1f7f3] p-3 text-xs leading-normal text-[#47715a]" role="status">
                {message}
              </p>
            )}
            <Button
              className="mt-1 h-[46px] w-full rounded-[9px] bg-[#217a58] font-[650] text-white shadow-[0_5px_12px_#217a5824] hover:bg-[#19694b] focus-visible:ring-[#5caa80] [&_svg]:ml-[5px]"
              type="submit"
              disabled={isSubmitting}
            >
              {isSubmitting ? "Đang gửi..." : "Gửi liên kết đặt lại"}{" "}
              <ArrowRight size={18} />
            </Button>
          </form>
          <Link className="mt-[21px] flex items-center justify-center gap-[7px] text-xs font-[650] text-[#28805d]" to="/login">
            <ArrowLeft size={16} /> Quay lại đăng nhập
          </Link>
        </div>
        <div className="flex justify-between gap-[15px] text-center text-[11px] text-[#91a197]">
          ? {new Date().getFullYear()} Helpcenter ? Super Admin
        </div>
      </section>
    </main>
  );
}
