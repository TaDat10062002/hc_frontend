import { useEffect, useRef, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/password-input";
import { isApiError } from "@/shared/errors";
import {
  selectClassName,
  statusLabels,
  userError,
  uuidPattern,
} from "../user-utils";
import type { UserFormDialogProps, UserFormFields } from "../types";
import { TenantSelect } from "./tenant-select";
import { UserDialog } from "./user-dialog";

export function UserFormDialog({
  user,
  onClose,
  onSave,
  onRestore,
  onTenantsLoaded,
}: UserFormDialogProps) {
  const readOnly = Boolean(user);
  const locked = Boolean(user);
  const [submitError, setSubmitError] = useState("");
  const tenantLabel = user?.tenant_id ?? "";
  const pending = useRef(false);
  const errorRef = useRef<HTMLDivElement>(null);
  const {
    register,
    handleSubmit,
    control,
    setValue,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<UserFormFields>({
    defaultValues: {
      name: user?.name ?? "",
      email: user?.email ?? "",
      password: "",
      confirmPassword: "",
      role: user?.role ?? "",
      tenant_id: user?.tenant_id ?? "",
    },
  });
  const tenantId = useWatch({ control, name: "tenant_id" });
  useEffect(() => {
    if (submitError) errorRef.current?.focus();
  }, [submitError]);
  async function submit(fields: UserFormFields) {
    if (pending.current || readOnly) return;
    pending.current = true;
    setSubmitError("");
    try {
      await onSave(fields);
    } catch (cause: unknown) {
      if (isApiError(cause)) {
        for (const [field, messages] of Object.entries(cause.details ?? {})) {
          if (
            ["name", "email", "role", "tenant_id", "password"].includes(field)
          )
            setError(field as keyof UserFormFields, {
              type: "server",
              message: messages[0],
            });
        }
      }
      setSubmitError(userError(cause));
    } finally {
      pending.current = false;
    }
  }
  const fieldError = (field: keyof UserFormFields) =>
    errors[field] && (
      <p
        id={`user-${field}-error`}
        role="alert"
        className="mt-1 text-sm text-red-700"
      >
        {errors[field]?.message}
      </p>
    );
  const fieldA11y = (field: keyof UserFormFields) => ({
    "aria-invalid": Boolean(errors[field]),
    "aria-describedby": errors[field] ? `user-${field}-error` : undefined,
  });
  return (
    <UserDialog
      title={
        user?.status === "DELETED"
          ? "Chi tiết user đã xóa"
          : user
            ? "Chi tiết user"
            : "Tạo user"
      }
      busy={isSubmitting}
      onClose={onClose}
    >
      <form noValidate onSubmit={handleSubmit(submit)} className="space-y-4">
        {user && (
          <div className="space-y-1 break-all rounded-lg bg-[#f5f9f6] p-3 text-xs text-[#587267]">
            <p>
              ID: {user.id} · {statusLabels[user.status]}
            </p>
            <p>
              Tạo: {new Date(user.createdAt).toLocaleString("vi-VN")} · Cập
              nhật: {new Date(user.updatedAt).toLocaleString("vi-VN")}
            </p>
          </div>
        )}
        <fieldset
          disabled={isSubmitting || readOnly}
          className="grid min-w-0 gap-4 sm:grid-cols-2"
        >
          <div className="min-w-0">
            <input
              type="hidden"
              {...register("tenant_id", {
                validate: (value) =>
                  uuidPattern.test(value) || "Vui lòng chọn tenant hợp lệ.",
              })}
            />
            <TenantSelect
              id="user-tenant_id"
              wideDropdown
              loadOnMount={Boolean(user)}
              required
              value={tenantId}
              selectedLabel={tenantLabel}
              disabled={locked || isSubmitting || readOnly}
              error={errors.tenant_id?.message}
              onChange={(id) =>
                setValue("tenant_id", id, {
                  shouldValidate: true,
                  shouldDirty: true,
                })
              }
              onTenantsLoaded={onTenantsLoaded}
            />
            {locked && (
              <p className="mt-2 text-xs text-[#587267]">
                Không thể chuyển user sang tenant khác, bất kể role.
              </p>
            )}
          </div>
          <div>
            <label
              htmlFor="user-role"
              className="mb-2 block text-sm font-medium"
            >
              Role{!user ? " *" : ""}
            </label>
            <select
              id="user-role"
              className={selectClassName}
              {...register("role", {
                validate: (value) =>
                  Boolean(user && user.role === null) ||
                  Boolean(value) ||
                  "Vui lòng chọn role.",
              })}
              {...fieldA11y("role")}
            >
              <option value="" disabled={Boolean(user?.role)}>
                {user && user.role === null
                  ? "Chưa có role (giữ nguyên)"
                  : "Chọn role"}
              </option>
              <option value="ADMIN">ADMIN</option>
              <option value="EDITOR">EDITOR</option>
            </select>
            {fieldError("role")}
          </div>
          <div>
            <label
              htmlFor="user-name"
              className="mb-2 block text-sm font-medium"
            >
              Tên *
            </label>
            <Input
              id="user-name"
              autoFocus
              {...register("name", {
                validate: (value) =>
                  Boolean(value.trim()) || "Vui lòng nhập tên.",
              })}
              {...fieldA11y("name")}
            />
            {fieldError("name")}
          </div>
          <fieldset disabled={Boolean(user)} className="min-w-0">
            <label
              htmlFor="user-email"
              className="mb-2 block text-sm font-medium"
            >
              Email *
            </label>
            <Input
              id="user-email"
              type="email"
              autoComplete="off"
              {...register("email", {
                validate: (value) =>
                  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim()) ||
                  "Email không hợp lệ.",
              })}
              {...fieldA11y("email")}
            />
            {fieldError("email")}
          </fieldset>
          {!user && (
            <>
              <div>
                <label
                  htmlFor="user-password"
                  className="mb-2 block text-sm font-medium"
                >
                  Mật khẩu * (10–128 ký tự)
                </label>
                <PasswordInput
                  id="user-password"
                  autoComplete="new-password"
                  {...register("password", {
                    minLength: {
                      value: 10,
                      message: "Mật khẩu cần ít nhất 10 ký tự.",
                    },
                    maxLength: {
                      value: 128,
                      message: "Mật khẩu tối đa 128 ký tự.",
                    },
                    required: "Vui lòng nhập mật khẩu.",
                    deps: ["confirmPassword"],
                  })}
                  {...fieldA11y("password")}
                />
                {fieldError("password")}
              </div>
              <div>
                <label
                  htmlFor="user-confirmPassword"
                  className="mb-2 block text-sm font-medium"
                >
                  Xác nhận mật khẩu *
                </label>
                <PasswordInput
                  id="user-confirmPassword"
                  autoComplete="new-password"
                  {...register("confirmPassword", {
                    required: "Vui lòng nhập lại mật khẩu.",
                    validate: (value, fields) =>
                      value === fields.password ||
                      "Mật khẩu xác nhận không khớp.",
                  })}
                  {...fieldA11y("confirmPassword")}
                />
                {fieldError("confirmPassword")}
              </div>
            </>
          )}
        </fieldset>
        {submitError && (
          <div
            ref={errorRef}
            tabIndex={-1}
            role="alert"
            className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800"
          >
            <p>{submitError}</p>
            {Object.keys(errors).map((field) => (
              <a
                key={field}
                className="mt-1 block underline"
                href={`#user-${field}`}
                onClick={(event) => {
                  event.preventDefault();
                  document.getElementById(`user-${field}`)?.focus();
                }}
              >
                {errors[field as keyof UserFormFields]?.message}
              </a>
            ))}
          </div>
        )}
        <div className="flex flex-wrap justify-end gap-2 border-t border-[#dfe9e2] pt-4">
          <Button
            type="button"
            variant="outline"
            disabled={isSubmitting}
            onClick={onClose}
          >
            Đóng
          </Button>
          {user?.status === "DELETED" ? (
            <Button type="button" onClick={() => onRestore(user)}>
              Khôi phục user
            </Button>
          ) : !user ? (
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Đang lưu…" : "Tạo user"}
            </Button>
          ) : null}
        </div>
      </form>
    </UserDialog>
  );
}
