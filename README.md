# Helpcenter frontend

Frontend React, Vite, TypeScript, Tailwind CSS v4 và shadcn/ui dành cho SUPERADMIN quản lý nền tảng. Hiện ứng dụng chỉ có màn hình khởi động; chưa có đăng nhập, guard hay chức năng quản trị.

## Phát triển

Cần Node.js 20.19+ hoặc 22.12+ (theo yêu cầu của Vite) và npm. Từ thư mục `frontend`:

```sh
npm ci
npm run dev
npm run build
```

Sao chép `.env.example` thành `.env` để cấu hình `PORT`. Mặc định mở `http://localhost:3000`; Vite sẽ báo lỗi nếu cổng đã cấu hình đang được sử dụng. Trên PowerShell nếu chính sách thực thi chặn `npm.ps1`, dùng `npm.cmd` thay cho `npm`.

Backend cũng mặc định dùng cổng 3000. Khi chạy cả hai cùng lúc, cấu hình biến `PORT` của backend sang cổng khác.

## Triển khai

Triển khai thư mục `dist/` trên tên miền quản trị platform và cấu hình HTTPS phù hợp. Việc kiểm tra tên miền không phải cơ chế xác thực hay phân quyền; ứng dụng chưa bảo vệ các trang quản trị.

Web server cần trả về `index.html` cho các đường dẫn frontend không trỏ tới tệp thực tế để truy cập trực tiếp và tải lại hoạt động với React Router. Giữ các đường dẫn API và tài nguyên tĩnh được xử lý riêng, không chuyển chúng sang trang frontend.

## Tổ chức mã

Quy ước xử lý lỗi API và cách thêm mã lỗi mới: [Hướng dẫn xử lý lỗi API](docs/api-error-handling.md).

- `src/app`: điểm ghép ứng dụng; `src/main.tsx` khởi tạo React.
- `src/components/ui`: component cơ sở shadcn/ui; `src/lib`: tiện ích dùng chung.
- `src/styles/globals.css`: Tailwind và biến theme.
- `src/router/index.tsx` khởi tạo router; `src/router/platform/` chứa các nhóm route platform. Thêm thư mục con theo chức năng khi số route tăng.
- `src/pages/platform/` chứa trang platform; các trang dùng chung có thể đặt trực tiếp trong `src/pages/` hoặc nhóm theo chức năng. `src/features` có thể chứa chức năng dùng chung khi cần.
- Hiện chỉ có route `/` và trang không tìm thấy. Khi triển khai xác thực, thêm layout và guard vào nhóm route phù hợp.

## Backend và bàn giao xác thực

Backend có prefix `/api/v1`, dùng session cookie HTTP-only `helpcenter.sid`; `/auth/me` trả danh tính, role, tenantId và permissions. Frontend chưa cấu hình HTTP client, API URL, proxy hay credentials. Khi triển khai xác thực, cần cấu hình các phần đó theo môi trường, kiểm tra cookie, CORS và HTTPS cùng backend; không đọc cookie bằng JavaScript hoặc lưu session ID trong localStorage. Backend chịu trách nhiệm kiểm tra session, quyền và phạm vi tenant.

Change `add-platform-admin-frontend` trong OpenSpec của backend đã dự kiến khởi tạo cùng stack và xác thực SUPERADMIN. Phần khởi tạo stack đã được change `organize-frontend-foundation` ở frontend thực hiện; khi tiếp tục cần rà soát phạm vi và planning home hợp lệ, tránh làm trùng. Các bước còn lại bao gồm kết nối API session, đăng nhập, `/me`, đăng xuất, xử lý lỗi, guard và giao diện platform theo spec của change đó. Workspace tenant và chính sách quyền tenant cần change riêng.

## Tài liệu đăng ký gói

Xem [luồng kích hoạt ban đầu, nâng Free → Pro và hạ Pro → Free](docs/tenant-registration-lifecycle.md).
