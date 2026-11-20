import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { PasswordInput } from "@/components/password-input";
import { isApiError } from "@/shared/errors";
import { userError } from "../user-utils";
import type { PasswordDialogProps, PasswordFormFields } from "../types";
import { UserDialog } from "./user-dialog";

export function UserPasswordDialog({ user, onClose, onSave }: PasswordDialogProps) {
  const { register, handleSubmit, reset, setError, formState: { errors, isSubmitting } } = useForm<PasswordFormFields>({ defaultValues: { newPassword: "" } });
  const pending = useRef(false);
  const errorRef = useRef<HTMLParagraphElement>(null);
  const [error, setSubmitError] = useState("");
  useEffect(() => { if (error) errorRef.current?.focus(); }, [error]);
  function close() { reset({ newPassword: "" }); onClose(); }
  async function submit(values: PasswordFormFields) {
    if (pending.current || user.status === "DELETED") return;
    pending.current = true; setSubmitError("");
    try { await onSave(values.newPassword); reset({ newPassword: "" }); }
    catch (cause: unknown) {
      if (isApiError(cause) && cause.details?.newPassword?.[0]) setError("newPassword", { type: "server", message: cause.details.newPassword[0] });
      setSubmitError(userError(cause));
    } finally { pending.current = false; }
  }
  return <UserDialog title="Đặt lại mật khẩu user" busy={isSubmitting} onClose={close}><form noValidate onSubmit={handleSubmit(submit)} className="space-y-4"><p className="break-words text-sm">{user.name} · {user.email}</p><div><label htmlFor="user-new-password" className="mb-2 block text-sm font-medium">Mật khẩu mới (10–128 ký tự)</label><PasswordInput id="user-new-password" autoFocus autoComplete="new-password" disabled={isSubmitting} {...register("newPassword", { required: "Vui lòng nhập mật khẩu mới.", minLength: { value: 10, message: "Mật khẩu cần ít nhất 10 ký tự." }, maxLength: { value: 128, message: "Mật khẩu tối đa 128 ký tự." } })} aria-invalid={Boolean(errors.newPassword)} aria-describedby={errors.newPassword ? "user-new-password-error" : "user-new-password-help"} />{errors.newPassword && <p id="user-new-password-error" role="alert" className="mt-1 text-sm text-red-700">{errors.newPassword.message}</p>}</div><p id="user-new-password-help" className="text-sm text-[#587267]">Không cần mật khẩu cũ. Mật khẩu mới áp dụng cho lần đăng nhập tiếp theo; các phiên hiện có không bị thu hồi.</p>{error && <p ref={errorRef} tabIndex={-1} role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-800">{error}</p>}<div className="flex flex-wrap justify-end gap-2"><Button type="button" variant="outline" disabled={isSubmitting} onClick={close}>Đóng</Button><Button type="submit" disabled={isSubmitting}>{isSubmitting ? "Đang lưu…" : "Đặt lại mật khẩu"}</Button></div></form></UserDialog>;
}
