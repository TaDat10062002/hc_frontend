import { TenantRbacErrorCode } from "./error-codes";

export const TENANT_RBAC_ERROR_MESSAGES: Record<(typeof TenantRbacErrorCode)[keyof typeof TenantRbacErrorCode], string> = {
  [TenantRbacErrorCode.TENANT_NOT_FOUND]: "Tenant không còn tồn tại.",
  [TenantRbacErrorCode.ROLE_NOT_FOUND]: "Role không còn tồn tại.",
  [TenantRbacErrorCode.PERMISSION_NOT_ASSIGNABLE]: "Không thể gán quyền về người dùng và vai trò cho role.",
  [TenantRbacErrorCode.PERMISSION_OUTSIDE_SNAPSHOT]: "Có quyền nằm ngoài phạm vi quyền của tenant.",
  [TenantRbacErrorCode.CONCURRENT_MODIFICATION]: "Dữ liệu vừa được thay đổi bởi thao tác khác. Vui lòng thử lại.",
  [TenantRbacErrorCode.ROLE_CODE_ALREADY_EXISTS]: "Code role đã tồn tại trong tenant.",
  [TenantRbacErrorCode.ROLE_IN_USE]: "Role đang được user sử dụng. Hãy gỡ hoặc đổi role của user trước.",
  [TenantRbacErrorCode.EMPTY_UPDATE]: "Không có thay đổi nào để cập nhật.",
  [TenantRbacErrorCode.USER_NOT_FOUND]: "Có user không tồn tại hoặc không thể gán role.",
  [TenantRbacErrorCode.USER_HAS_DIFFERENT_ROLE]: "Có user đang giữ role khác nên không thể gỡ.",
  [TenantRbacErrorCode.INVALID_CURSOR]: "Không thể tiếp tục tải danh sách role. Vui lòng tải lại.",
  [TenantRbacErrorCode.INVALID_PAGINATION]: "Thông tin phân trang role không hợp lệ.",
};
