import { getErrorMessage, isApiError } from "@/shared/errors";

export function getPackageErrorMessage(cause: unknown): string {
  if (!isApiError(cause)) return getErrorMessage(cause);
  if (cause.status === 404) return "Gói không còn tồn tại.";
  if (cause.status === 409) {
    if (/code already exists/i.test(cause.message)) return "Mã gói đã tồn tại.";
    if (/only inactive packages/i.test(cause.message))
      return "Chỉ gói ngừng hoạt động và chưa có tenant sử dụng mới được sửa hoặc xóa.";
    if (/tenant/i.test(cause.message)) return "Gói đang được tenant sử dụng.";
    if (/inactive/i.test(cause.message))
      return "Chỉ gói ngừng hoạt động và chưa có tenant sử dụng mới được sửa hoặc xóa.";
    return "Gói đã thay đổi. Vui lòng tải lại và thử lại.";
  }
  return getErrorMessage(cause);
}
