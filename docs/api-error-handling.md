# Xử lý lỗi API ở frontend

API lỗi được chuyển thành `ApiError` trong `src/lib/api.ts`, kể cả khi HTTP trả 2xx nhưng `success: false`. Đối tượng này giữ `code` và HTTP status; FE không hiển thị `message` hoặc chi tiết validation từ BE.

`getErrorMessage(code)` trong `src/shared/errors/messages-by-code.ts` trả thông báo tiếng Việt theo code. Hàm dùng bảng chung cho lỗi HTTP, mạng và timeout, cùng bảng riêng của login, package, tenant, user, tenant registration và tenant RBAC. `system-permissions` chỉ dùng mã HTTP chung. Code thiếu hoặc chưa biết nhận thông báo mặc định. Khi BE bổ sung code mới, cập nhật `errors/error-codes.ts` và `errors/error-messages.ts` của feature tương ứng rồi đăng ký bảng vào hàm chung. Chạy `node scripts/error-messages.test.mjs` để kiểm tra danh sách code FE khớp BE và mọi code có message.

Nơi gọi API dùng `getErrorCode(error)` để lấy code. Lỗi tải danh sách xuất hiện trong vùng danh sách. Với thao tác hoặc modal, gọi `toastApiError(error)` một lần; helper bỏ qua request bị hủy và chọn Toaster trong dialog đang mở để toast không bị che. Form chỉ dùng validation FE để báo lỗi từng trường. Các nhánh dựa vào status cho session hoặc tải lại dữ liệu được giữ riêng khỏi việc chọn message.

Các hằng số code BE nằm trong `backend/src/modules/auth/errors/` và `backend/src/modules/platform/<feature>/errors/`. Exception filter của BE trả code chung `BAD_REQUEST`, `UNAUTHORIZED`, `FORBIDDEN`, `NOT_FOUND`, `TOO_MANY_REQUESTS` và `INTERNAL_SERVER_ERROR`; code feature được ưu tiên khi có. FE vẫn dùng fallback nếu gặp response chưa có code.
