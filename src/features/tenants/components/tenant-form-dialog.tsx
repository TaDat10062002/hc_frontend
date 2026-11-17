import { useLayoutEffect, useRef, type RefObject } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Building2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getErrorMessage, isApiError } from "@/shared/errors";
import type { Tenant, TenantFormFields, TenantPayload } from "../types";

interface Props {
  dialogRef: RefObject<HTMLDialogElement | null>;
  editingTenant: Tenant | null;
  onClose: () => void;
  onCreate: (payload: TenantPayload) => Promise<void>;
  onUpdate: (id: string, payload: TenantPayload) => Promise<void>;
}

const blank: TenantFormFields = { name: "", email: "", slug: "" };

export function TenantFormDialog({ dialogRef, editingTenant, onClose, onCreate, onUpdate }: Props) {
  const savingRef = useRef(false);
  const tenant = editingTenant;
  const readOnly = tenant?.status === "DELETED";
  const { register, handleSubmit, reset, setError, formState: { errors, isSubmitting } } = useForm<TenantFormFields>({ defaultValues: blank });

  useLayoutEffect(() => {
    reset(tenant ? { name: tenant.name, email: tenant.email, slug: tenant.slug } : blank);
  }, [tenant, reset]);

  async function submit(values: TenantFormFields) {
    if (readOnly || savingRef.current) return;
    savingRef.current = true;
    const payload: TenantPayload = {
      name: values.name.trim(), email: values.email.trim().toLowerCase(), slug: values.slug.trim().toLowerCase(), packageId: tenant?.packageId ?? null,
    };
    try {
      if (tenant) await onUpdate(tenant.id, payload);
      else await onCreate(payload);
      dialogRef.current?.close();
    } catch (cause: unknown) {
      if (isApiError(cause)) {
        for (const [field, messages] of Object.entries(cause.details ?? {})) {
          if (field === "name" || field === "email" || field === "slug") {
            setError(field, { type: "server", message: messages[0] });
          }
        }
        if (cause.status === 409) {
          toast.error(/email or slug already exists/i.test(cause.message) ? "Email hoặc slug đã được sử dụng." : "Không thể lưu tenant do dữ liệu đã thay đổi. Vui lòng tải lại.");
          return;
        }
      }
      toast.error(getErrorMessage(cause));
    } finally {
      savingRef.current = false;
    }
  }

  const fieldClassName = "mt-1.5 h-10 rounded-xl border-[#dfe9e2] shadow-none focus-visible:border-[#217a58] focus-visible:ring-[#217a58]/15";
  const labelClassName = "block text-sm font-semibold text-[#29493c]";
  const errorClassName = "mt-1 text-xs text-[#b42318]";

  return (
    <dialog ref={dialogRef} data-tenant-dialog aria-labelledby="tenant-dialog-title" aria-describedby="tenant-dialog-description" className="m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-xl overflow-y-auto rounded-2xl border-0 bg-white p-0 text-[#173c32] shadow-2xl backdrop:bg-[#102b21]/50" onCancel={(event) => { if (isSubmitting) event.preventDefault(); }} onClose={() => { reset(); onClose(); }}>
      <div className="flex items-start justify-between gap-3 bg-[#f5f9f6] px-5 py-4">
        <div className="flex items-start gap-3">
          <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-[#e4f2e8] text-[#217a58]"><Building2 size={18} aria-hidden="true" /></span>
          <div>
            <h2 id="tenant-dialog-title" className="text-lg font-bold">{readOnly ? "Chi tiết tenant" : tenant ? "Sửa tenant" : "Tạo tenant mới"}</h2>
            <p id="tenant-dialog-description" className="text-xs leading-5 text-[#587267]">{readOnly ? "Tenant đã xóa chỉ có thể xem và khôi phục." : tenant ? "Cập nhật thông tin tenant." : "Nhập thông tin tenant mới."}</p>
          </div>
        </div>
        <Button type="button" variant="outline" size="sm" aria-label="Đóng" disabled={isSubmitting} className="size-9 shrink-0 rounded-lg border-[#dde9df] bg-white p-0" onClick={() => dialogRef.current?.close()}><X size={16} aria-hidden="true" /></Button>
      </div>
      <form className="space-y-4 px-5 py-4" noValidate onSubmit={handleSubmit(submit)}>
        {tenant && <dl className="grid grid-cols-2 gap-x-4 gap-y-2 rounded-xl border border-[#e9f0eb] bg-[#f9fbf9] p-3 text-xs sm:grid-cols-3">
          <div><dt className="font-semibold text-[#344c40]">Trạng thái</dt><dd className="text-[#587267]">{tenant.status === "ACTIVE" ? "Đang hoạt động" : tenant.status === "INACTIVE" ? "Ngừng hoạt động" : "Đã xóa"}</dd></div>
          <div><dt className="font-semibold text-[#344c40]">Ngày tạo</dt><dd className="text-[#587267]">{new Date(tenant.createdAt).toLocaleString("vi-VN")}</dd></div>
          <div><dt className="font-semibold text-[#344c40]">Cập nhật</dt><dd className="text-[#587267]">{new Date(tenant.updatedAt).toLocaleString("vi-VN")}</dd></div>
          <div className="col-span-2 flex min-w-0 gap-2 sm:col-span-3"><dt className="shrink-0 font-semibold text-[#344c40]">ID</dt><dd className="min-w-0 truncate font-mono text-[#587267]" title={tenant.id}>{tenant.id}</dd></div>
        </dl>}
        <div className="grid gap-4 sm:grid-cols-2">
          <div><label htmlFor="tenant-name" className={labelClassName}>Tên tenant <span className="text-[#b42318]" aria-hidden="true">*</span></label><Input id="tenant-name" autoFocus={!readOnly} disabled={readOnly} aria-invalid={!!errors.name} className={fieldClassName} {...register("name", { required: "Vui lòng nhập tên tenant.", validate: (value) => !!value.trim() || "Vui lòng nhập tên tenant." })} />{errors.name && <p role="alert" className={errorClassName}>{errors.name.message}</p>}</div>
          <div><label htmlFor="tenant-email" className={labelClassName}>Email <span className="text-[#b42318]" aria-hidden="true">*</span></label><Input id="tenant-email" type="email" disabled={readOnly} aria-invalid={!!errors.email} className={fieldClassName} {...register("email", { required: "Vui lòng nhập email.", pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: "Email không hợp lệ." } })} />{errors.email && <p role="alert" className={errorClassName}>{errors.email.message}</p>}</div>
        </div>
        <div><label htmlFor="tenant-slug" className={labelClassName}>Slug <span className="text-[#b42318]" aria-hidden="true">*</span></label><Input id="tenant-slug" disabled={readOnly} aria-invalid={!!errors.slug} className={fieldClassName} {...register("slug", { required: "Vui lòng nhập slug.", validate: (value) => /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value.trim().toLowerCase()) || "Slug chỉ gồm chữ thường, số và dấu gạch nối." })} />{errors.slug && <p role="alert" className={errorClassName}>{errors.slug.message}</p>}</div>
        <div className="flex flex-wrap justify-end gap-2 border-t border-[#e9f0eb] pt-4">
          <Button type="button" variant="outline" disabled={isSubmitting} className="h-10 rounded-xl px-4" onClick={() => dialogRef.current?.close()}>{tenant ? "Đóng" : "Hủy"}</Button>
          {!readOnly && <Button type="submit" disabled={isSubmitting} className="h-10 rounded-xl bg-[#217a58] px-4 text-white hover:bg-[#19694b]">{isSubmitting ? "Đang lưu..." : tenant ? "Lưu thay đổi" : "Tạo tenant"}</Button>}
        </div>
      </form>
    </dialog>
  );
}
