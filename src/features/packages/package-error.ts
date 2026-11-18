import { getErrorMessage, isApiError } from "@/shared/errors";

export function getPackageErrorMessage(cause: unknown): string {
  if (!isApiError(cause)) return getErrorMessage(cause);
  if (cause.status === 404) return "Gói không còn tồn tại.";
  if (cause.status === 409) {
    if (/code already exists/i.test(cause.message)) return "Mã gói đã tồn tại.";
    if (/package is used by a tenant registration/i.test(cause.message))
      return "Không thể ngừng hoạt động gói vì đang có tenant sử dụng gói này.";
    if (/only inactive packages/i.test(cause.message))
      return "Chỉ gói ngừng hoạt động và chưa được sử dụng mới được sửa hoặc xóa.";
    if (/inactive/i.test(cause.message))
      return "Chỉ gói ngừng hoạt động và chưa được sử dụng mới được sửa hoặc xóa.";
    return "Không thể thực hiện thao tác với gói này. Vui lòng tải lại và thử lại.";
  }
  return getErrorMessage(cause);
}
