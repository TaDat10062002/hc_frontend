# Hướng dẫn xử lý lỗi API ở frontend

## Luồng hiện tại

```text
BE trả lỗi → Axios `api` chuẩn hoá thành `ApiError`
→ nơi gọi API bắt lỗi → `showError(error)`
→ `getErrorMessage(error)` chọn thông báo tiếng Việt → Sonner hiển thị toast
```

Backend trả lỗi theo dạng `{ success: false, data, message, code? }`. Lỗi validation có thể có `data.errors` gồm các phần tử `{ field, messages }`. Interceptor trong `src/lib/api.ts` đọc dạng này, giữ `code`, HTTP status và chuyển `data.errors` thành `ApiError.details`. Không dùng `message` của backend để hiển thị cho người dùng.

Interceptor **không tự hiển thị toast**. Nơi gọi API quyết định lúc nào cần báo lỗi. Request bị huỷ chủ động được giữ nguyên và `showError` sẽ bỏ qua.

## Cách dùng trong chức năng mới

Dùng Axios instance `api` từ `@/lib/api` trong service. Khi cần báo lỗi ở UI hoặc hook, bắt lỗi và gọi `showError`:

```ts
import { showError } from "@/shared/errors";
import { userService } from "../services/user.service";

async function submit() {
  try {
    await userService.create(payload);
  } catch (error) {
    showError(error);
  }
}
```

Nếu cần hiển thị thông báo theo cách khác, dùng `getErrorMessage(error)`; không dùng trực tiếp `error.message` hoặc `response.data.message` của BE. Chỉ gọi toast một lần cho mỗi lỗi.

```ts
import { ErrorCode, isApiError, showError } from "@/shared/errors";

if (isApiError(error) && error.code === ErrorCode.AUTH_INVALID_SESSION) {
  // Xử lý riêng trường hợp này nếu chức năng cần.
}
showError(error);
```

## Thứ tự chọn thông báo

`getErrorMessage` tìm thông báo theo thứ tự: `code` trong `ERROR_MESSAGES` → HTTP status trong `STATUS_MESSAGES` → `DEFAULT_MESSAGE`. Lỗi không nhận được response được interceptor gán `NETWORK_ERROR` hoặc `TIMEOUT` nên có thông báo riêng. Lỗi không phải `ApiError` dùng thông báo mặc định.

Ví dụ: `AUTH_INVALID_CREDENTIALS` hiện “Email hoặc mật khẩu không chính xác.”; code mới chưa được map với status `404` hiện “Không tìm thấy dữ liệu.”

## Khi backend thêm mã lỗi

1. Xác nhận mã và shape response trong backend; mã auth hiện được định nghĩa ở `backend/src/modules/auth/auth-errors.ts`.
2. Thêm mã vào `src/shared/errors/error-codes.ts`.
3. Thêm câu tiếng Việt tương ứng vào `src/shared/errors/error-messages.ts`.
4. Chỉ sửa `src/lib/api.ts` nếu backend thay đổi shape response.

`NETWORK_ERROR`, `TIMEOUT` và `UNKNOWN` là mã do frontend tạo. Các file trong `src/shared/errors/` lần lượt chứa danh sách mã, bảng thông báo, lớp `ApiError`, hàm chọn thông báo và hàm hiển thị toast. `src/app/app.tsx` đã mount `<Toaster />` của Sonner.

`ApiError.details` hiện chỉ được chuẩn hoá để dùng về sau; chưa có helper gán lỗi vào field của form. Không hiển thị `messages` trong `details` trực tiếp nếu chưa có quy tắc chuyển thành thông báo thân thiện.
