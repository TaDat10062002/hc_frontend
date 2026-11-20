import { getErrorMessage, isApiError } from "@/shared/errors";
import type { CreateUserPayload, UpdateUserPayload, User, UserFilters, UserFormFields } from "./types";

export const emptyFilters: UserFilters = { search: "", status: "", tenant_id: "", created_from: "", created_to: "", updated_from: "", updated_to: "" };
export const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
export const statusLabels = { ACTIVE: "Hoạt động", INACTIVE: "Ngừng hoạt động", DELETED: "Đã xóa" };
export const selectClassName = "h-10 w-full min-w-0 rounded-md border border-[#dfe9e2] bg-white px-3 text-sm text-[#173c32] focus-visible:outline-2 focus-visible:outline-[#217a58] disabled:opacity-60";
export function userError(cause: unknown) {
  if (isApiError(cause)) {
    if (cause.status === 401) return "Phiên đăng nhập không còn hợp lệ. Vui lòng đăng nhập lại.";
    if (cause.status === 403) return "Chỉ SUPERADMIN đang hoạt động được quản lý user.";
    if ((cause.status === 409 || cause.status === 404 || cause.status === 400) && cause.message !== cause.code) return cause.message;
  }
  return getErrorMessage(cause);
}
export function validCalendarDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split("-").map(Number);
  const leap = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
  const days = [31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  return year > 0 && month >= 1 && month <= 12 && day >= 1 && day <= days[month - 1];
}
export function filterErrors(filters: UserFilters) {
  const errors: Partial<Record<keyof UserFilters, string>> = {};
  if (filters.tenant_id && !uuidPattern.test(filters.tenant_id)) errors.tenant_id = "Nhập UUID tenant hợp lệ.";
  for (const field of ["created_from", "created_to", "updated_from", "updated_to"] as const) {
    if (filters[field] && !validCalendarDate(filters[field])) errors[field] = "Ngày không hợp lệ (YYYY-MM-DD).";
  }
  if (filters.created_from && filters.created_to && filters.created_from > filters.created_to) errors.created_to = "Ngày đến phải từ ngày bắt đầu trở đi.";
  if (filters.updated_from && filters.updated_to && filters.updated_from > filters.updated_to) errors.updated_to = "Ngày đến phải từ ngày bắt đầu trở đi.";
  return errors;
}
export function createPayload(values: UserFormFields): CreateUserPayload {
  if (!values.role) throw new Error("Vui lòng chọn role.");
  return { name: values.name.trim(), email: values.email.trim().toLowerCase(), password: values.password, tenant_id: values.tenant_id, role: values.role };
}
export function updatePayload(user: User, values: UserFormFields): UpdateUserPayload {
  const payload: UpdateUserPayload = {};
  if (values.name.trim() !== user.name) payload.name = values.name.trim();
  if (values.email.trim().toLowerCase() !== user.email) payload.email = values.email.trim().toLowerCase();
  if (values.role && values.role !== user.role) payload.role = values.role;
  return payload;
}
