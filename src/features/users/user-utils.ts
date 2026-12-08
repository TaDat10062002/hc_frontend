import { getErrorCode } from "@/shared/errors/get-error-code";
import { getErrorMessage } from "@/shared/errors/messages-by-code";
import type { CreateUserPayload, UpdateUserPayload, User, UserFilters, UserFormFields } from "./types";

export const emptyFilters: UserFilters = { search: "", status: "", tenant_id: "" };
export const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
export const statusLabels = { ACTIVE: "Hoạt động", INACTIVE: "Ngừng hoạt động", DELETED: "Đã xóa", RETAINED: "Được giữ lại" };
export const statusFilterLabels = { ...statusLabels, LOCKED: "Tạm khóa" };
// Tenant vượt giới hạn: user ACTIVE không đăng nhập được, trừ ADMIN.
export function isLockedUser(user: User) {
  return user.tenantStatus === "EXCEEDED" && user.status === "ACTIVE" && user.role !== "ADMIN";
}
export function userStatusLabel(user: User) {
  return isLockedUser(user) ? "Tạm khóa" : statusLabels[user.status];
}

export const selectClassName = "h-10 w-full min-w-0 rounded-md border border-[#dfe9e2] bg-white px-3 text-sm text-[#173c32] focus-visible:outline-2 focus-visible:outline-[#217a58] disabled:opacity-60";
export function userError(cause: unknown) {
  return getErrorMessage(getErrorCode(cause));
}
export function filterErrors(filters: UserFilters) {
  const errors: Partial<Record<keyof UserFilters, string>> = {};
  if (filters.tenant_id && !uuidPattern.test(filters.tenant_id)) errors.tenant_id = "Nhập UUID tenant hợp lệ.";
  return errors;
}
export function createPayload(values: UserFormFields): CreateUserPayload {
  if (!values.role_id) throw new Error("Vui lòng chọn role.");
  return { name: values.name.trim(), email: values.email.trim().toLowerCase(), password: values.password, tenant_id: values.tenant_id, role_id: values.role_id };
}
export function updatePayload(user: User, values: UserFormFields): UpdateUserPayload {
  const payload: UpdateUserPayload = {};
  if (values.name.trim() !== user.name) payload.name = values.name.trim();
  if (values.role_id && values.role_id !== user.role_id) payload.role_id = values.role_id;
  return payload;
}
