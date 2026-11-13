# Đề xuất: Tổ chức nền tảng frontend

## Why

Cần một nền tảng nhất quán để phát triển frontend quản trị nền tảng dành cho SUPERADMIN. Frontend tenant nằm ngoài phạm vi ứng dụng này.

## What Changes

- Khởi tạo một ứng dụng React, Vite và TypeScript với Tailwind CSS v4 và cấu hình shadcn/ui.
- Tổ chức mã theo chức năng platform và phần dùng chung; quản lý route tại một điểm rõ ràng để mở rộng các trang.
- Cung cấp ứng dụng khởi động và hướng dẫn phát triển, build cùng cấu hình kết nối backend.
- Không triển khai đăng nhập, guard, phân quyền, quản lý tenant hoặc nghiệp vụ workspace trong change này. Các hành vi này cần được đặc tả và triển khai riêng.

## Capabilities

### New Capabilities

Không có. Đây là change nền tảng và tổ chức mã, không đưa ra yêu cầu nghiệp vụ mới.

### Modified Capabilities

Không có.

## Impact

- Repository frontend: cấu hình dự án, mã khởi động, styles và tài liệu phát triển.
- Bổ sung dependency cần thiết cho React, Vite, TypeScript, Tailwind CSS v4 và shadcn/ui.
- Không thay đổi backend hoặc hợp đồng API. Change `add-platform-admin-frontend` tại backend đã đề xuất xác thực platform; cần phối hợp phạm vi trước khi triển khai change đó để tránh làm trùng.
