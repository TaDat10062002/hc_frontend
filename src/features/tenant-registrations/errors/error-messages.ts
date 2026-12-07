import { TenantRegistrationErrorCode } from "./error-codes";

export const TENANT_REGISTRATION_ERROR_MESSAGES: Record<(typeof TenantRegistrationErrorCode)[keyof typeof TenantRegistrationErrorCode], string> = {
  [TenantRegistrationErrorCode.NOT_FOUND]: "Đăng ký gói không còn tồn tại.",
  [TenantRegistrationErrorCode.PACKAGE_CHANGE_NOT_ALLOWED]: "Không thể chuyển gói cho đăng ký ở trạng thái hiện tại.",
  [TenantRegistrationErrorCode.UPGRADE_DATES_REQUIRED]: "Vui lòng chọn ngày bắt đầu và ngày kết thúc khi nâng cấp gói.",
  [TenantRegistrationErrorCode.PACKAGE_DATES_REQUIRED]: "Gói này yêu cầu ngày bắt đầu và ngày kết thúc.",
  [TenantRegistrationErrorCode.PACKAGE_NOT_FOUND]: "Gói được chọn không còn tồn tại.",
  [TenantRegistrationErrorCode.DOWNGRADE_USER_LIMIT]: "Số người dùng hiện tại vượt giới hạn của gói đích.",
  [TenantRegistrationErrorCode.INVALID_DATES]: "Khoảng thời gian đăng ký không hợp lệ.",
  [TenantRegistrationErrorCode.ALREADY_EXISTS]: "Tenant đã có đăng ký gói.",
  [TenantRegistrationErrorCode.TENANT_OR_PACKAGE_NOT_FOUND]: "Tenant hoặc gói được chọn không còn tồn tại.",
  [TenantRegistrationErrorCode.INVALID_PAGINATION]: "Thông tin phân trang đăng ký không hợp lệ.",
  [TenantRegistrationErrorCode.UPDATE_NOT_ALLOWED]: "Chỉ có thể sửa đăng ký đang chờ.",
  [TenantRegistrationErrorCode.DELETE_NOT_ALLOWED]: "Chỉ có thể xóa đăng ký đang chờ.",
  [TenantRegistrationErrorCode.INVALID_DATE_RANGE]: "Ngày bắt đầu phải trước hoặc bằng ngày kết thúc.",
  [TenantRegistrationErrorCode.ACTIVATION_NOT_ALLOWED]: "Chỉ có thể kích hoạt đăng ký đang chờ.",
  [TenantRegistrationErrorCode.ACTIVATION_CONFLICT]: "Không thể kích hoạt do email quản trị hoặc quyền tenant đã được sử dụng.",
};
