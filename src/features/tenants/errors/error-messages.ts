import { TenantErrorCode } from "./error-codes";

export const TENANT_ERROR_MESSAGES: Record<(typeof TenantErrorCode)[keyof typeof TenantErrorCode], string> = {
  [TenantErrorCode.INVALID_LIMIT]: "Số lượng tenant cần tải không hợp lệ.",
  [TenantErrorCode.EMAIL_OR_SLUG_ALREADY_EXISTS]: "Email hoặc slug tenant đã được sử dụng.",
  [TenantErrorCode.INVALID_PAGINATION]: "Thông tin phân trang tenant không hợp lệ.",
  [TenantErrorCode.NOT_FOUND]: "Tenant không còn tồn tại.",
  [TenantErrorCode.STATUS_NOT_ALLOWED]: "Trạng thái tenant không cho phép thao tác này.",
  [TenantErrorCode.INVALID_CURSOR]: "Không thể tiếp tục tải danh sách tenant. Vui lòng tải lại.",
  [TenantErrorCode.EXCEEDED_ACTIVATION_NOT_ALLOWED]: "Tenant đang vượt giới hạn người dùng. Hãy nâng gói để kích hoạt.",
};
