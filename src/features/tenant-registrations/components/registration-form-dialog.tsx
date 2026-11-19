import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type RefObject,
} from "react";
import { useForm, useWatch } from "react-hook-form";
import { toast, Toaster } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getErrorMessage, isApiError } from "@/shared/errors";
import { packagesService } from "@/features/packages/services/packages.service";
import { usePermissionCatalog } from "@/features/packages/hooks/use-permission-catalog";
import { ReferenceSelect } from "./reference-select";
import type {
  CreateRegistrationPayload,
  RegistrationPackage,
  TenantRegistration,
} from "../types";

interface Props {
  dialogRef: RefObject<HTMLDialogElement | null>;
  isOpen: boolean;
  registration: TenantRegistration | null;
  onClose: () => void;
  onCreate: (payload: CreateRegistrationPayload) => Promise<void>;
  onUpdate: (id: string, packageId: string) => Promise<void>;
  onRetry: () => void;
}

const readOnlyFieldClassName =
  "h-10 border-[#dfe9e2] bg-[#f5f9f6] text-[#344c40] shadow-none focus-visible:ring-0";

export function RegistrationFormDialog({
  dialogRef,
  isOpen,
  registration,
  onClose,
  onCreate,
  onUpdate,
  onRetry,
}: Props) {
  const submittingRef = useRef(false);
  const [submitError, setSubmitError] = useState("");
  const [tenantLabel, setTenantLabel] = useState("");
  const [packageLabel, setPackageLabel] = useState("");
  const [selectedPackage, setSelectedPackage] =
    useState<RegistrationPackage | null>(registration?.package ?? null);
  const [permissionRetry, setPermissionRetry] = useState(0);
  const [packageSelected, setPackageSelected] = useState(false);
  const [packagePermissions, setPackagePermissions] = useState<{
    packageId: string;
    codes: string[];
    loading: boolean;
    error: string | null;
  }>({ packageId: "", codes: [], loading: false, error: null });
  const {
    catalog,
    loading: catalogLoading,
    error: catalogError,
    retry: retryCatalog,
  } = usePermissionCatalog(isOpen && packageSelected);
  const {
    control,
    handleSubmit,
    reset,
    setValue,
    setError,
    clearErrors,
    formState: { errors, isSubmitting },
  } = useForm<CreateRegistrationPayload>({
    defaultValues: { tenantId: "", packageId: "" },
  });
  const tenantId = useWatch({ control, name: "tenantId" }) ?? "";
  const packageId = useWatch({ control, name: "packageId" }) ?? "";
  const readOnly = Boolean(registration && registration.status !== "PENDING");
  const visiblePermissions =
    packagePermissions.packageId === packageId
      ? packagePermissions
      : { packageId, codes: [], loading: Boolean(packageId), error: null };
  const permissionDetails = new Map(
    catalog?.map((item) => [item.code, item]) ?? [],
  );
  const orderedPermissionCodes = [...visiblePermissions.codes].sort(
    (a, b) =>
      (permissionDetails.get(a)?.displayOrder ?? Number.MAX_SAFE_INTEGER) -
        (permissionDetails.get(b)?.displayOrder ?? Number.MAX_SAFE_INTEGER) ||
      a.localeCompare(b),
  );

  useLayoutEffect(() => {
    if (isOpen && !dialogRef.current?.open) dialogRef.current?.showModal();
    if (!isOpen && dialogRef.current?.open) dialogRef.current.close();
  }, [isOpen, dialogRef]);

  useLayoutEffect(() => {
    reset({
      tenantId: registration?.tenantId ?? "",
      packageId: registration?.packageId ?? "",
    });
    setTenantLabel(registration?.tenantEmail ?? "");
    setPackageLabel(
      registration
        ? `${registration.package.code} · ${registration.package.name}`
        : "",
    );
    setSelectedPackage(registration?.package ?? null);
    setPackageSelected(false);
    setSubmitError("");
  }, [registration, reset]);

  useEffect(() => {
    if (!isOpen || !packageId) return;
    let cancelled = false;
    setPackagePermissions({ packageId, codes: [], loading: true, error: null });
    void packagesService
      .findOne(packageId)
      .then((details) => {
        if (!cancelled)
          setPackagePermissions({
            packageId,
            codes: details.permissionCodes,
            loading: false,
            error: null,
          });
      })
      .catch((cause: unknown) => {
        if (!cancelled)
          setPackagePermissions({
            packageId,
            codes: [],
            loading: false,
            error: getErrorMessage(cause),
          });
      });
    return () => {
      cancelled = true;
    };
  }, [isOpen, packageId, permissionRetry]);

  async function submit(values: CreateRegistrationPayload) {
    if (readOnly || submittingRef.current) return;
    if (!values.tenantId || !values.packageId) {
      if (!values.tenantId)
        setError("tenantId", { message: "Vui lòng chọn tenant." });
      if (!values.packageId)
        setError("packageId", { message: "Vui lòng chọn gói." });
      return;
    }
    submittingRef.current = true;
    setSubmitError("");
    try {
      if (registration) await onUpdate(registration.id, values.packageId);
      else
        await onCreate({
          tenantId: values.tenantId,
          packageId: values.packageId,
        });
      dialogRef.current?.close();
    } catch (cause: unknown) {
      if (isApiError(cause)) {
        for (const [field, messages] of Object.entries(cause.details ?? {})) {
          if (field === "tenantId" || field === "packageId")
            setError(field, { type: "server", message: messages[0] });
        }
        if (cause.status === 409) {
          if (!registration) {
            toast.error("Tenant này đã đăng ký gói trước đó!", {
              id: "tenant-registration-already-exists",
              toasterId: "registration-form-errors",
            });
            return;
          }
          setSubmitError(
            "Đăng ký đã đổi trạng thái và không thể sửa. Vui lòng tải lại.",
          );
          return;
        }
      }
      setSubmitError(getErrorMessage(cause));
    } finally {
      submittingRef.current = false;
    }
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="registration-dialog-title"
      className="m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-6xl overflow-y-auto rounded-2xl border-0 bg-white p-0 text-[#173c32] shadow-2xl backdrop:bg-[#102b21]/50"
      onCancel={(event) => {
        if (isSubmitting) event.preventDefault();
      }}
      onClose={() => {
        reset();
        setSubmitError("");
        onClose();
      }}
    >
      <Toaster id="registration-form-errors" richColors position="top-right" />
      <div className="border-b border-[#e9f0eb] bg-[#f5f9f6] px-5 py-4 sm:px-6">
        <h2 id="registration-dialog-title" className="text-lg font-bold">
          {readOnly
            ? "Chi tiết đăng ký"
            : registration
              ? "Đổi gói đăng ký"
              : "Tạo đăng ký gói"}
        </h2>
        <p className="mt-1 text-sm text-[#587267]">
          {readOnly
            ? "Đăng ký này chỉ có thể xem."
            : registration
              ? "Chọn gói mới cho tenant này."
              : "Chọn tenant và gói để tạo đăng ký."}
        </p>
      </div>
      <form
        noValidate
        onSubmit={handleSubmit(submit)}
        className="space-y-4 px-5 py-4 sm:px-6"
      >
        {registration && (
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 rounded-lg bg-[#f5f9f6] px-3 py-2 text-xs text-[#587267]">
            <span
              className={`font-semibold ${registration.status === "ACTIVE" ? "text-[#176746]" : "text-[#52635a]"}`}
            >
              {registration.status === "PENDING"
                ? "Đang chờ"
                : "Đang hoạt động"}
            </span>
            <span>
              Tạo: {new Date(registration.createdAt).toLocaleString("vi-VN")}
            </span>
            <span>
              Cập nhật:{" "}
              {new Date(registration.updatedAt).toLocaleString("vi-VN")}
            </span>
            {registration.startedAt && (
              <span>
                Bắt đầu:{" "}
                {new Date(registration.startedAt).toLocaleString("vi-VN")}
              </span>
            )}
            {registration.endedAt && (
              <span>
                Kết thúc:{" "}
                {new Date(registration.endedAt).toLocaleString("vi-VN")}
              </span>
            )}
          </div>
        )}
        <div className="grid items-start gap-4 lg:grid-cols-2 lg:gap-5">
          <section
            aria-labelledby="selected-package-title"
            className="min-w-0 rounded-xl border border-[#e0e9e2] bg-[#fbfcfb] p-4 sm:p-5"
          >
            <div className="mb-5 border-b border-[#e3ece5] pb-4">
              <h3 id="selected-package-title" className="text-base font-bold">
                Thông tin gói đăng ký
              </h3>
              <p className="mt-1 text-sm text-[#587267]">
                Tenant, gói và các thông số của đăng ký.
              </p>
            </div>
            <div className="space-y-4">
              <ReferenceSelect
                kind="tenant"
                label="Tenant"
                id="registration-tenant"
                required
                value={tenantId}
                selectedLabel={tenantLabel}
                error={errors.tenantId?.message}
                disabled={Boolean(registration) || isSubmitting}
                onChange={(id, label) => {
                  setValue("tenantId", id, { shouldValidate: true });
                  clearErrors("tenantId");
                  setTenantLabel(label);
                }}
              />
              <ReferenceSelect
                kind="package"
                label="Gói"
                id="registration-package"
                required
                value={packageId}
                selectedLabel={packageLabel}
                error={errors.packageId?.message}
                disabled={readOnly || isSubmitting}
                onChange={(id, label, details) => {
                  setPackageSelected(Boolean(id));
                  setValue("packageId", id, { shouldValidate: true });
                  clearErrors("packageId");
                  setPackageLabel(label);
                  setSelectedPackage(details ?? null);
                }}
              />
            </div>
            {selectedPackage ? (
              <div className="mt-5 grid gap-3 border-t border-[#e3ece5] pt-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="selected-package-code"
                    className="mb-1 block text-xs font-semibold text-[#587267]"
                  >
                    Mã gói
                  </label>
                  <Input
                    id="selected-package-code"
                    value={selectedPackage.code}
                    readOnly
                    className={readOnlyFieldClassName}
                  />
                </div>
                <div>
                  <label
                    htmlFor="selected-package-name"
                    className="mb-1 block text-xs font-semibold text-[#587267]"
                  >
                    Tên gói
                  </label>
                  <Input
                    id="selected-package-name"
                    value={selectedPackage.name}
                    readOnly
                    className={readOnlyFieldClassName}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label
                    htmlFor="selected-package-max-users"
                    className="mb-1 block text-xs font-semibold text-[#587267]"
                  >
                    Số người dùng tối đa
                  </label>
                  <Input
                    id="selected-package-max-users"
                    value={selectedPackage.maxUsers}
                    readOnly
                    className={readOnlyFieldClassName}
                  />
                </div>
                <div className="sm:col-span-2">
                  <p
                    id="selected-package-description-label"
                    className="mb-1 text-xs font-semibold text-[#587267]"
                  >
                    Mô tả
                  </p>
                  <div
                    aria-labelledby="selected-package-description-label"
                    className="min-h-20 whitespace-pre-wrap break-words rounded-lg border border-[#dfe9e2] bg-[#f5f9f6] px-3 py-2 text-sm leading-6 text-[#344c40]"
                  >
                    {selectedPackage.description || "Không có mô tả."}
                  </div>
                </div>
              </div>
            ) : (
              <p className="mt-5 border-t border-[#e3ece5] pt-5 text-sm text-[#587267]">
                Chọn một gói để xem thông tin.
              </p>
            )}
          </section>
          <section
            aria-labelledby="registration-permissions-title"
            className="min-w-0 rounded-xl border border-[#e0e9e2] bg-white p-4 sm:p-5"
          >
            <div className="mb-5 flex flex-wrap items-start justify-between gap-2 border-b border-[#e3ece5] pb-4">
              <div>
                <h3
                  id="registration-permissions-title"
                  className="text-base font-bold"
                >
                  Danh sách quyền
                </h3>
                <p className="mt-1 text-sm text-[#587267]">
                  Các quyền thuộc gói đang chọn.
                </p>
              </div>
              <span className="rounded-full bg-[#eaf5ee] px-3 py-1 text-xs font-semibold text-[#176746]">
                {visiblePermissions.loading
                  ? "Đang tải"
                  : `${orderedPermissionCodes.length} quyền`}
              </span>
            </div>
            {!packageId && (
              <p className="rounded-lg bg-[#f5f9f6] px-4 py-6 text-center text-sm text-[#587267]">
                Chọn gói ở bên trái để xem quyền.
              </p>
            )}
            {packageId && visiblePermissions.loading && (
              <p role="status" className="text-sm text-[#587267]">
                Đang tải quyền của gói...
              </p>
            )}
            {packageId && visiblePermissions.error && (
              <div
                role="alert"
                className="rounded-lg border border-[#f1cfca] bg-[#fff4f2] p-4 text-sm text-[#9c2419]"
              >
                <p>Không thể tải quyền của gói. {visiblePermissions.error}</p>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="mt-3"
                  onClick={() => setPermissionRetry((value) => value + 1)}
                >
                  Thử lại
                </Button>
              </div>
            )}
            {packageId &&
              !visiblePermissions.loading &&
              !visiblePermissions.error && (
                <>
                  {catalogLoading && (
                    <p role="status" className="mb-3 text-xs text-[#587267]">
                      Đang tải tên quyền...
                    </p>
                  )}
                  {catalogError && (
                    <p role="alert" className="mb-3 text-xs text-[#9c2419]">
                      Không thể tải tên quyền. Danh sách vẫn hiển thị mã quyền.{" "}
                      <button
                        type="button"
                        className="font-semibold underline"
                        onClick={retryCatalog}
                      >
                        Thử lại
                      </button>
                    </p>
                  )}
                  {orderedPermissionCodes.length > 0 ? (
                    <ul className="max-h-[55dvh] space-y-2 overflow-y-auto pr-1">
                      {orderedPermissionCodes.map((code) => {
                        const permission = permissionDetails.get(code);
                        return (
                          <li
                            key={code}
                            className="rounded-lg border border-[#e3ece5] bg-[#f8faf8] px-3 py-2.5"
                          >
                            <p className="text-sm font-semibold text-[#173c32]">
                              {permission?.name ?? code}
                            </p>
                            <p className="mt-0.5 break-all font-mono text-xs text-[#176746]">
                              {code}
                            </p>
                            {permission?.description && (
                              <p className="mt-1 text-xs leading-5 text-[#587267]">
                                {permission.description}
                              </p>
                            )}
                          </li>
                        );
                      })}
                    </ul>
                  ) : (
                    <p className="rounded-lg bg-[#f5f9f6] px-4 py-6 text-center text-sm text-[#587267]">
                      Gói này chưa có quyền.
                    </p>
                  )}
                </>
              )}
          </section>
        </div>
        {submitError && (
          <div
            role="alert"
            className="rounded-xl border border-[#f1cfca] bg-[#fff4f2] p-3 text-sm text-[#9c2419]"
          >
            <p>{submitError}</p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="mt-2"
              onClick={onRetry}
            >
              Tải lại danh sách
            </Button>
          </div>
        )}
        <div className="flex justify-end gap-2 border-t border-[#e9f0eb] pt-4">
          <Button
            type="button"
            variant="outline"
            disabled={isSubmitting}
            onClick={() => dialogRef.current?.close()}
          >
            {readOnly ? "Đóng" : "Hủy"}
          </Button>
          {!readOnly && (
            <Button
              type="submit"
              disabled={isSubmitting}
              className="bg-[#217a58] text-white hover:bg-[#19694b]"
            >
              {isSubmitting
                ? "Đang lưu..."
                : registration
                  ? "Lưu gói"
                  : "Tạo đăng ký"}
            </Button>
          )}
        </div>
      </form>
    </dialog>
  );
}
