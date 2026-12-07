import { LOGIN_ERROR_MESSAGES } from "../../features/login/errors/error-messages";
import { PACKAGE_ERROR_MESSAGES } from "../../features/packages/errors/error-messages";
import { TENANT_ERROR_MESSAGES } from "../../features/tenants/errors/error-messages";
import { USER_ERROR_MESSAGES } from "../../features/users/errors/error-messages";
import { TENANT_REGISTRATION_ERROR_MESSAGES } from "../../features/tenant-registrations/errors/error-messages";
import { TENANT_RBAC_ERROR_MESSAGES } from "../../features/tenant-rbac/errors/error-messages";

export const DEFAULT_ERROR_MESSAGE = "Đã có lỗi xảy ra. Vui lòng thử lại.";

const messages: Record<string, string> = {
  BAD_REQUEST: "Dữ liệu không hợp lệ. Vui lòng kiểm tra lại.",
  UNAUTHORIZED: "Bạn cần đăng nhập để tiếp tục.",
  FORBIDDEN: "Bạn không có quyền truy cập.",
  NOT_FOUND: "Không tìm thấy dữ liệu.",
  TOO_MANY_REQUESTS: "Thao tác quá nhanh. Vui lòng thử lại sau.",
  INTERNAL_SERVER_ERROR: "Hệ thống đang gặp sự cố. Vui lòng thử lại sau.",
  NETWORK_ERROR:
    "Không thể kết nối đến máy chủ. Vui lòng kiểm tra kết nối và thử lại.",
  TIMEOUT: "Yêu cầu quá thời gian. Vui lòng thử lại.",
  ...LOGIN_ERROR_MESSAGES,
  ...PACKAGE_ERROR_MESSAGES,
  ...TENANT_ERROR_MESSAGES,
  ...USER_ERROR_MESSAGES,
  ...TENANT_REGISTRATION_ERROR_MESSAGES,
  ...TENANT_RBAC_ERROR_MESSAGES,
};

export function getErrorMessage(code?: string): string {
  return (
    (code && Object.hasOwn(messages, code) ? messages[code] : undefined) ??
    DEFAULT_ERROR_MESSAGE
  );
}
