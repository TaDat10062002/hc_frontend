import { useLayoutEffect, useRef } from "react";
import { useForm } from "react-hook-form";
import { LoaderCircle, ShieldCheck, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PermissionMatrix } from "@/shared/components/permission-matrix/permission-matrix";
import { ModalErrorToaster } from "@/shared/errors/modal-error-toaster";
import { getErrorCode } from "@/shared/errors/get-error-code";
import { toastApiError } from "@/shared/errors/toast-api-error";
import { TenantRbacErrorCode } from "../errors/error-codes";
import { useTenantPermissions } from "../hooks/use-tenant-permissions";
import type {
  RoleFormDialogProps,
  RoleFormFields,
  UpdateRolePayload,
} from "../types";

const codePattern = /^(?!ADMIN$|SUPERADMIN$)[A-Z][A-Z0-9_]{0,99}$/;
const labelClassName = "block text-sm font-semibold text-[#29493c]";
const errorClassName = "mt-1 text-xs text-[#b42318]";
const sameSet = (a: string[], b: string[]) =>
  a.length === b.length && a.every((item) => b.includes(item));

export function RoleFormDialog({
  tenantId,
  role,
  onClose,
  onCreate,
  onUpdate,
}: RoleFormDialogProps) {
  const savingRef = useRef(false);
  const dialogRef = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    const dialog = dialogRef.current;
    dialog?.showModal();
    return () => {
      dialog?.close();
      opener?.focus();
    };
  }, []);
  const permissions = useTenantPermissions(tenantId);
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<RoleFormFields>({
    defaultValues: {
      code: role?.code ?? "",
      name: role?.name ?? "",
      description: role?.description ?? "",
      permissionCodes: role?.effectivePermissionCodes ?? [],
    },
  });
  const selectedCodes = watch("permissionCodes");
  const hasIneffective = Boolean(
    role &&
    role.permissionCodes.some(
      (code) => !role.effectivePermissionCodes.includes(code),
    ),
  );

  async function submit(values: RoleFormFields) {
    if (savingRef.current || !permissions.catalog) return;
    savingRef.current = true;
    const code = values.code.trim().toUpperCase();
    const name = values.name.trim();
    const description = values.description.trim() ? values.description : null;
    try {
      if (!role) {
        await onCreate({
          code,
          name,
          description,
          permissionCodes: values.permissionCodes,
        });
      } else {
        const payload: UpdateRolePayload = {};
        if (code !== role.code) payload.code = code;
        if (name !== role.name) payload.name = name;
        if (values.description !== (role.description ?? ""))
          payload.description = description;
        if (!sameSet(values.permissionCodes, role.effectivePermissionCodes))
          payload.permissionCodes = values.permissionCodes;
        if (Object.keys(payload).length) await onUpdate(role.id, payload);
      }
      onClose();
    } catch (cause: unknown) {
      toastApiError(cause);
      // Role đã bị xóa ở nơi khác: đóng form, danh sách đã được tải lại.
      if (getErrorCode(cause) === TenantRbacErrorCode.ROLE_NOT_FOUND) onClose();
    } finally {
      savingRef.current = false;
    }
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="role-dialog-title"
      className="m-auto h-[calc(100dvh-2rem)] max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-[1480px] flex-col overflow-hidden rounded-2xl border-0 bg-white p-0 text-[#173c32] shadow-2xl backdrop:bg-[#102b21]/50 open:flex"
      onCancel={(event) => {
        event.preventDefault();
        if (!isSubmitting) onClose();
      }}
    >
      <ModalErrorToaster />
      <div className="flex shrink-0 items-start justify-between gap-4 bg-[#f5f9f6] px-6 py-5">
        <div className="flex items-start gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#e4f2e8] text-[#217a58]">
            <ShieldCheck size={20} aria-hidden="true" />
          </span>
          <div>
            <h2 id="role-dialog-title" className="text-xl font-bold">
              {role ? "Sửa role" : "Tạo role mới"}
            </h2>
            <p className="mt-1 text-sm leading-5 text-[#587267]">
              {role
                ? "Cập nhật thông tin và quyền của role."
                : "Nhập thông tin và chọn quyền cho role mới."}
            </p>
          </div>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          aria-label="Đóng"
          disabled={isSubmitting}
          className="size-11 shrink-0 rounded-xl border-[#dde9df] bg-white p-0"
          onClick={onClose}
        >
          <X size={16} aria-hidden="true" />
        </Button>
      </div>
      <form
        noValidate
        className="flex min-h-0 flex-1 flex-col"
        onSubmit={handleSubmit(submit)}
      >
        <div className="grid min-h-0 flex-1 content-start gap-8 overflow-y-auto px-6 py-6 lg:grid-cols-[minmax(300px,380px)_minmax(0,1fr)]">
          <section
            aria-labelledby="role-info-title"
            className="min-w-0 space-y-5 lg:border-r lg:border-[#e9f0eb] lg:pr-8"
          >
            <div>
              <h3 id="role-info-title" className="text-base font-bold">
                Thông tin role
              </h3>
              <p className="mt-1 text-sm text-[#587267]">
                Các trường có dấu * là bắt buộc.
              </p>
            </div>
            <div>
              <label htmlFor="role-code" className={labelClassName}>
                Code *
              </label>
              <Input
                id="role-code"
                className="mt-2 h-11 rounded-xl uppercase"
                aria-invalid={!!errors.code}
                {...register("code", {
                  validate: (value) =>
                    codePattern.test(value.trim().toUpperCase()) ||
                    "Code bắt đầu bằng chữ cái, chỉ gồm A-Z, 0-9, _, tối đa 100 ký tự và khác ADMIN, SUPERADMIN.",
                })}
              />
              {errors.code && (
                <p role="alert" className={errorClassName}>
                  {errors.code.message}
                </p>
              )}
            </div>
            <div>
              <label htmlFor="role-name" className={labelClassName}>
                Tên role *
              </label>
              <Input
                id="role-name"
                className="mt-2 h-11 rounded-xl"
                aria-invalid={!!errors.name}
                {...register("name", {
                  validate: (value) =>
                    !value.trim()
                      ? "Vui lòng nhập tên role."
                      : value.trim().length <= 150 ||
                        "Tên role tối đa 150 ký tự.",
                })}
              />
              {errors.name && (
                <p role="alert" className={errorClassName}>
                  {errors.name.message}
                </p>
              )}
            </div>
            <div>
              <label htmlFor="role-description" className={labelClassName}>
                Mô tả
              </label>
              <textarea
                id="role-description"
                rows={4}
                className="mt-1.5 w-full rounded-lg border border-[#dfe9e2] px-3 py-2 text-sm focus-visible:outline-2 focus-visible:outline-[#217a58]"
                {...register("description")}
              />
            </div>
          </section>
          <div className="min-w-0 space-y-4">
            {hasIneffective && (
              <p
                role="alert"
                className="rounded-xl border border-[#f0dcae] bg-[#fff9ea] p-3 text-sm text-[#7a5a0a]"
              >
                Role có quyền đã cấu hình nhưng không còn hiệu lực với tenant.
                Nếu thay đổi quyền, các quyền đó sẽ bị loại khỏi cấu hình.
              </p>
            )}
            {permissions.loading ? (
              <div
                role="status"
                className="flex h-80 items-center justify-center gap-2 text-sm text-[#587267]"
              >
                <LoaderCircle
                  size={22}
                  aria-hidden="true"
                  className="motion-safe:animate-spin"
                />
                Đang tải danh mục quyền...
              </div>
            ) : permissions.catalog?.length === 0 ? (
              <div
                role="status"
                className="flex h-full min-h-80 items-center justify-center px-4 text-center"
              >
                <p className="bg-[linear-gradient(110deg,#587267_40%,#a8d5bd_50%,#587267_60%)] bg-[length:200%_100%] bg-clip-text text-xl font-semibold text-transparent motion-safe:animate-[text-shimmer_2.5s_linear_infinite]">
                  Tenant chưa có đăng ký gói nào cả.
                </p>
              </div>
            ) : (
              <PermissionMatrix
                catalog={permissions.catalog}
                loading={false}
                error={permissions.error}
                onRetry={permissions.retry}
                readOnly={isSubmitting}
                selectedCodes={selectedCodes}
                onChange={(codes) => setValue("permissionCodes", codes)}
              />
            )}
          </div>
        </div>
        <div className="flex shrink-0 flex-wrap justify-end gap-3 border-t border-[#e9f0eb] px-6 py-4">
          <Button
            type="button"
            variant="outline"
            disabled={isSubmitting}
            className="h-11 rounded-xl px-5"
            onClick={onClose}
          >
            Hủy
          </Button>
          <Button
            type="submit"
            disabled={isSubmitting || !permissions.catalog}
            className="h-11 rounded-xl bg-[#217a58] px-5 text-white hover:bg-[#19694b]"
          >
            {isSubmitting ? "Đang lưu..." : role ? "Lưu thay đổi" : "Tạo role"}
          </Button>
        </div>
      </form>
    </dialog>
  );
}
