import type { ErrorCode } from "./error-codes";

export const ERROR_MESSAGES: Partial<Record<ErrorCode, string>> = {
  AUTH_INVALID_CREDENTIALS: "Email hoặc mật khẩu không chính xác.",
  AUTH_INVALID_CURRENT_PASSWORD: "Mật khẩu hiện tại không chính xác.",
  AUTH_INVALID_SESSION: "Phiên đăng nhập không hợp lệ. Vui lòng đăng nhập lại.",
  AUTH_SESSION_UNAVAILABLE:
    "Không thể tạo phiên đăng nhập. Vui lòng thử lại sau.",
  AUTH_INVALID_RESET_LINK:
    "Liên kết đặt lại mật khẩu không hợp lệ hoặc đã hết hạn.",
  NETWORK_ERROR:
    "Không thể kết nối đến máy chủ. Vui lòng kiểm tra kết nối và thử lại.",
  TIMEOUT: "Yêu cầu quá thời gian. Vui lòng thử lại.",
};

export const STATUS_MESSAGES: Record<number, string> = {
  400: "Dữ liệu không hợp lệ. Vui lòng kiểm tra lại.",
  401: "Bạn cần đăng nhập để tiếp tục.",
  403: "Bạn không có quyền truy cập.",
  404: "Không tìm thấy dữ liệu.",
  429: "Thao tác quá nhanh. Vui lòng thử lại sau.",
  500: "Hệ thống đang gặp sự cố. Vui lòng thử lại sau.",
};

export const DEFAULT_MESSAGE = "Đã có lỗi xảy ra. Vui lòng thử lại.";
