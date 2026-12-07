import { PackageErrorCode } from "./error-codes";

export const PACKAGE_ERROR_MESSAGES: Record<(typeof PackageErrorCode)[keyof typeof PackageErrorCode], string> = {
  [PackageErrorCode.CODE_ALREADY_EXISTS]: "Mã gói đã tồn tại.",
  [PackageErrorCode.PERMISSION_NOT_FOUND]: "Quyền đã chọn không còn tồn tại. Vui lòng kiểm tra lại.",
  [PackageErrorCode.INVALID_PAGINATION]: "Thông tin phân trang không hợp lệ.",
  [PackageErrorCode.NOT_FOUND]: "Gói không còn tồn tại.",
  [PackageErrorCode.IN_USE]: "Không thể thực hiện thao tác vì gói đang được sử dụng.",
  [PackageErrorCode.UPDATE_NOT_ALLOWED]: "Không thể chỉnh sửa gói này.",
  [PackageErrorCode.DELETE_NOT_ALLOWED]: "Không thể xóa gói này.",
  [PackageErrorCode.CONCURRENT_MODIFICATION]: "Dữ liệu gói đã thay đổi. Vui lòng tải lại và thử lại.",
};
