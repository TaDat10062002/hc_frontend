import { LoginErrorCode } from "./error-codes";

export const LOGIN_ERROR_MESSAGES: Record<(typeof LoginErrorCode)[keyof typeof LoginErrorCode], string> = {
  [LoginErrorCode.INVALID_CREDENTIALS]: "Email hoặc mật khẩu không chính xác.",
  [LoginErrorCode.TENANT_INACTIVE]:
    "Tổ chức của bạn đang ngừng hoạt động. Vui lòng liên hệ quản trị viên hệ thống.",
  [LoginErrorCode.TENANT_LIMIT_EXCEEDED]:
    "Tổ chức của bạn đã vượt giới hạn người dùng của gói. Vui lòng liên hệ quản trị viên.",
  [LoginErrorCode.ACCOUNT_UNAVAILABLE]:
    "Tài khoản của bạn hiện không thể đăng nhập. Vui lòng liên hệ quản trị viên.",
  [LoginErrorCode.INVALID_CURRENT_PASSWORD]: "Mật khẩu hiện tại không chính xác.",
  [LoginErrorCode.INVALID_SESSION]: "Phiên đăng nhập không hợp lệ. Vui lòng đăng nhập lại.",
  [LoginErrorCode.SESSION_UNAVAILABLE]: "Không thể tạo phiên đăng nhập. Vui lòng thử lại sau.",
  [LoginErrorCode.INVALID_RESET_LINK]: "Liên kết đặt lại mật khẩu không hợp lệ hoặc đã hết hạn.",
};
