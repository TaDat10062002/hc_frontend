import { useEffect, type RefObject } from "react";
import { useForm, useWatch } from "react-hook-form";
import { Package, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { usePermissionCatalog } from "../hooks/use-permission-catalog";
import { PermissionMatrix } from "./permission-matrix";
import type { CreatePackageFields, PackageRow } from "../types";

const fieldClassName =
  "mt-2 h-11 rounded-xl border-[#dfe9e2] shadow-none focus-visible:border-[#217a58] focus-visible:ring-[#217a58]/15";
const labelClassName = "block text-sm font-semibold text-[#29493c]";
const errorClassName = "mt-1 text-xs text-[#b42318]";

interface PackageFormDialogProps {
  dialogRef: RefObject<HTMLDialogElement | null>;
  isOpen: boolean;
  editingPackage: PackageRow | null;
  onSaveEdit: (originalCode: string, values: CreatePackageFields) => void;
  onClose: () => void;
}

export function PackageFormDialog({
  dialogRef,
  isOpen,
  editingPackage,
  onSaveEdit,
  onClose,
}: PackageFormDialogProps) {
  const { catalog, loading, error, retry } = usePermissionCatalog(isOpen);
  const {
    register,
    handleSubmit,
    reset,
    control,
    setValue,
    formState: { errors },
  } = useForm<CreatePackageFields>({
    defaultValues: {
      code: "",
      name: "",
      description: "",
      maxUser: 1,
      permissionCodes: [],
    },
  });
  const selectedCodes = useWatch({ control, name: "permissionCodes" }) ?? [];
  const knownCodes = new Set(catalog?.map((item) => item.code) ?? []);
  const hasUnknownCodes = selectedCodes.some((code) => !knownCodes.has(code));

  useEffect(() => {
    reset(
      editingPackage
        ? {
            code: editingPackage.code,
            name: editingPackage.name,
            description: editingPackage.description,
            maxUser: editingPackage.maxUser,
            permissionCodes: editingPackage.permissionCodes,
          }
        : {
            code: "",
            name: "",
            description: "",
            maxUser: 1,
            permissionCodes: [],
          },
    );
  }, [editingPackage, reset]);

  function closeDialog() {
    dialogRef.current?.close();
  }

  function previewSubmit(values: CreatePackageFields) {
    if (!catalog || hasUnknownCodes) return;
    if (editingPackage) {
      onSaveEdit(editingPackage.code, values);
      toast.info("Đã cập nhật dữ liệu mẫu. Chưa gọi API.");
    } else {
      toast.info("Đây là giao diện mẫu. Gói chưa được lưu.");
    }
    closeDialog();
  }

  return (
    <dialog
      ref={dialogRef}
      data-package-dialog
      aria-labelledby="package-dialog-title"
      aria-describedby="package-dialog-description"
      className="m-auto w-[calc(100%-2rem)] max-w-[1480px] max-h-[calc(100dvh-2rem)] overflow-y-auto rounded-2xl border-0 bg-white p-0 text-[#173c32] shadow-2xl backdrop:bg-[#102b21]/50"
      onClose={() => {
        reset();
        onClose();
      }}
    >
      <div className="flex items-start justify-between gap-4 bg-[#f5f9f6] px-6 py-6">
        <div className="flex items-start gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#e4f2e8] text-[#217a58]">
            <Package size={20} aria-hidden="true" />
          </span>
          <div>
            <h2 id="package-dialog-title" className="text-xl font-bold">
              {editingPackage ? "Chỉnh sửa gói" : "Tạo gói mới"}
            </h2>
            <p
              id="package-dialog-description"
              className="mt-1 text-sm leading-5 text-[#587267]"
            >
              {editingPackage
                ? "Chỉnh sửa thông tin và quyền của gói trong dữ liệu mẫu."
                : "Nhập thông tin gói. Dữ liệu chưa được lưu ở bản xem trước."}
            </p>
          </div>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          aria-label="Đóng"
          className="size-11 shrink-0 rounded-xl border-[#dde9df] bg-white p-0"
          onClick={closeDialog}
        >
          <X size={16} aria-hidden="true" />
        </Button>
      </div>

      <form
        onSubmit={handleSubmit(previewSubmit)}
        noValidate
        className="px-6 py-6"
      >
        <div className="grid gap-8 lg:grid-cols-[minmax(300px,380px)_minmax(0,1fr)]">
          <section
            aria-labelledby="package-info-title"
            className="space-y-5 lg:border-r lg:border-[#e9f0eb] lg:pr-8"
          >
            <div>
              <h3
                id="package-info-title"
                className="text-base font-bold text-[#173c32]"
              >
                Thông tin gói
              </h3>
              <p className="mt-1 text-sm text-[#587267]">
                Các trường có dấu * là bắt buộc.
              </p>
            </div>
            <div>
              <label htmlFor="package-code" className={labelClassName}>
                Mã gói{" "}
                <span aria-hidden="true" className="text-[#b42318]">
                  *
                </span>
              </label>
              <Input
                id="package-code"
                autoFocus
                placeholder="Ví dụ: BASIC"
                className={fieldClassName}
                aria-invalid={!!errors.code}
                aria-describedby={
                  errors.code ? "package-code-error" : undefined
                }
                {...register("code", { required: "Vui lòng nhập mã gói." })}
              />
              {errors.code && (
                <p
                  id="package-code-error"
                  role="alert"
                  className={errorClassName}
                >
                  {errors.code.message}
                </p>
              )}
            </div>
            <div>
              <label htmlFor="package-name" className={labelClassName}>
                Tên gói{" "}
                <span aria-hidden="true" className="text-[#b42318]">
                  *
                </span>
              </label>
              <Input
                id="package-name"
                placeholder="Tên gói"
                className={fieldClassName}
                aria-invalid={!!errors.name}
                aria-describedby={
                  errors.name ? "package-name-error" : undefined
                }
                {...register("name", { required: "Vui lòng nhập tên gói." })}
              />
              {errors.name && (
                <p
                  id="package-name-error"
                  role="alert"
                  className={errorClassName}
                >
                  {errors.name.message}
                </p>
              )}
            </div>
            <div>
              <label htmlFor="package-description" className={labelClassName}>
                Mô tả{" "}
                <span className="font-normal text-[#587267]">
                  (không bắt buộc)
                </span>
              </label>
              <textarea
                id="package-description"
                rows={4}
                placeholder="Mô tả ngắn về gói"
                className="mt-2 min-h-[120px] w-full min-w-0 max-w-full resize-y rounded-xl border border-[#dfe9e2] bg-white px-3 py-3 text-sm leading-6 outline-none placeholder:text-neutral-400 focus-visible:border-[#217a58] focus-visible:ring-2 focus-visible:ring-[#217a58]/15"
                {...register("description")}
              />
            </div>
            <div>
              <label htmlFor="package-max-user" className={labelClassName}>
                Số người dùng tối đa{" "}
                <span aria-hidden="true" className="text-[#b42318]">
                  *
                </span>
              </label>
              <Input
                id="package-max-user"
                type="number"
                min={1}
                step={1}
                className={fieldClassName}
                aria-invalid={!!errors.maxUser}
                aria-describedby={
                  errors.maxUser ? "package-max-user-error" : undefined
                }
                {...register("maxUser", {
                  valueAsNumber: true,
                  required: "Vui lòng nhập số người dùng tối đa.",
                  min: { value: 1, message: "Số người dùng phải lớn hơn 0." },
                })}
              />
              {errors.maxUser && (
                <p
                  id="package-max-user-error"
                  role="alert"
                  className={errorClassName}
                >
                  {errors.maxUser.message}
                </p>
              )}
            </div>
          </section>
          <PermissionMatrix
            catalog={catalog}
            loading={loading}
            error={error}
            onRetry={retry}
            selectedCodes={selectedCodes}
            onChange={(codes) =>
              setValue("permissionCodes", codes, { shouldDirty: true })
            }
          />
          {catalog && hasUnknownCodes && (
            <p role="alert" className="text-sm text-[#b42318]">
              Gói có mã quyền không còn trong danh mục. Vui lòng kiểm tra trước
              khi lưu.
            </p>
          )}
        </div>
        <div className="mt-6 flex flex-wrap justify-end gap-3 border-t border-[#e9f0eb] pt-6">
          <Button
            type="button"
            variant="outline"
            className="h-11 rounded-xl px-5"
            onClick={closeDialog}
          >
            Hủy
          </Button>
          <Button
            type="submit"
            disabled={!catalog || loading || hasUnknownCodes}
            className="h-11 rounded-xl bg-[#217a58] px-5 text-white hover:bg-[#19694b]"
          >
            {editingPackage ? "Lưu thay đổi" : "Tạo gói"}
          </Button>
        </div>
      </form>
    </dialog>
  );
}
