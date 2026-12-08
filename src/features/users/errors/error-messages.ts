import { UserErrorCode } from "./error-codes";

export const USER_ERROR_MESSAGES: Record<(typeof UserErrorCode)[keyof typeof UserErrorCode], string> = {
  [UserErrorCode.ROLE_NOT_FOUND]: "Vai trò được chọn không còn tồn tại.",
  [UserErrorCode.SUPERADMIN_NOT_ALLOWED]: "Không thể gán vai trò SUPERADMIN cho người dùng tenant.",
  [UserErrorCode.TENANT_CHANGE_NOT_ALLOWED]: "Không thể chuyển người dùng sang tenant khác.",
  [UserErrorCode.NOT_FOUND]: "Người dùng không còn tồn tại.",
  [UserErrorCode.STATUS_NOT_ALLOWED]: "Trạng thái người dùng không cho phép thao tác này.",
  [UserErrorCode.TENANT_NOT_FOUND]: "Tenant của người dùng không còn tồn tại.",
  [UserErrorCode.TENANT_NOT_ACTIVE]: "Tenant và đăng ký gói phải đang hoạt động.",
  [UserErrorCode.TENANT_PACKAGE_MISSING]: "Tenant chưa có gói sử dụng.",
  [UserErrorCode.LIMIT_REACHED]: "Tenant đã đạt giới hạn số người dùng của gói.",
  [UserErrorCode.REQUESTED_ROLE_MISSING]: "Vai trò được chọn chưa được gán cho tenant.",
  [UserErrorCode.ACTIVE_ADMIN_ALREADY_EXISTS]: "Tenant đã có một quản trị viên đang hoạt động.",
  [UserErrorCode.ACTIVE_ADMIN_ROLE_LOCKED]: "Không thể đổi quyền của quản trị viên (ADMIN) đang hoạt động.",
  [UserErrorCode.CONCURRENT_MODIFICATION]: "Thông tin người dùng đã thay đổi. Vui lòng tải lại và thử lại.",
  [UserErrorCode.INVALID_PAGINATION]: "Thông tin phân trang người dùng không hợp lệ.",
  [UserErrorCode.EMPTY_UPDATE]: "Vui lòng chọn ít nhất một thông tin cần cập nhật.",
  [UserErrorCode.EMAIL_ALREADY_EXISTS]: "Email người dùng đã được sử dụng.",
  [UserErrorCode.INVALID_DATE]: "Ngày được chọn không hợp lệ.",
  [UserErrorCode.INVALID_DATE_RANGE]: "Ngày bắt đầu phải trước hoặc bằng ngày kết thúc.",
  [UserErrorCode.TENANT_NOT_EXCEEDED]: "Tenant không vượt giới hạn người dùng.",
  [UserErrorCode.RETAINED_LIMIT_EXCEEDED]: "Số người dùng được chọn vượt giới hạn của gói.",
};
