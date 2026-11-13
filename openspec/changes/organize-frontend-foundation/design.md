# Thiết kế

## Context

Frontend đã có ứng dụng khởi động dành cho platform. Backend có session cookie HTTP-only và `/api/v1/auth/me` trả role, tenantId và permissions. Change platform ở backend mô tả xác thực nhưng chưa được triển khai tại frontend. Xem phạm vi trong proposal.

## Goals / Non-Goals

**Goals:** Thiết lập nơi đặt mã rõ ràng, có thể build và mở rộng theo từng chức năng.

**Non-Goals:** Không triển khai frontend tenant, xác thực hoặc chính sách phân quyền; không đưa giao diện placeholder thành khu vực được bảo vệ.

## Decisions

1. **Ứng dụng platform riêng.** `src/pages/platform` chứa các trang quản trị nền tảng; `src/features` có thể chứa chức năng dùng chung khi cần. Không ghép workspace tenant hoặc chọn khu vực theo hostname vào ứng dụng này. Tách phạm vi giúp mã và triển khai platform độc lập với frontend tenant trong tương lai.
2. **UI cơ sở ở `src/components/ui`.** Cấu hình shadcn/ui theo Tailwind v4, đặt theme trong CSS toàn cục và component nghiệp vụ cạnh feature. Một hệ thống thiết kế tự xây từ đầu làm tăng chi phí chưa cần thiết.
3. **Quản lý route platform với React Router.** `src/router/index.tsx` khởi tạo router; `src/router/platform/` khai báo các route platform. Các trang tương ứng nằm trong `src/pages/platform/`, còn trang không tìm thấy nằm trong `src/pages/`. Khi thêm chức năng, nhóm route và trang vào thư mục con tương ứng; guard sẽ được bổ sung trong change xác thực. So với đặt toàn bộ đường dẫn trong điểm khởi động, cách này giữ route dễ tìm khi ứng dụng mở rộng. Chưa thêm HTTP client hoặc state library khi chưa sử dụng.
4. **Tích hợp backend theo môi trường ở change xác thực.** Ghi nhận API prefix `/api/v1`, cookie HTTP-only và nhu cầu credentials; proxy và client được cấu hình khi có request thực tế. Không đọc cookie bằng JavaScript hay lưu session ID trong localStorage. So với xây client chưa được sử dụng, cách này tránh tạo hợp đồng dự đoán.

## Risks / Trade-offs

- [Change xác thực platform ở backend có phạm vi khởi tạo chồng lấn] → Phối hợp và cập nhật kế hoạch thực thi trước khi apply change đó; không sửa change backend trong phạm vi này.
- [Chưa có kiểm tra quyền] → Không công bố ứng dụng khởi động là giao diện quản trị hoàn chỉnh; xác thực và kiểm tra quyền cần change riêng, backend vẫn là nơi thực thi quyền.
- [Dependency và cách cấu hình có thể thay đổi] → Dùng hướng dẫn chính thức tương thích tại thời điểm triển khai, khóa phiên bản qua lockfile và kiểm tra build.
- [Cookie hoặc CORS không phù hợp môi trường] → Khi tích hợp xác thực, cấu hình origin frontend platform, API, cookie và HTTPS theo môi trường thực tế.

## Migration Plan

Khởi tạo dự án trong repository frontend, kiểm tra chạy phát triển và build production, rồi tích hợp các change nghiệp vụ sau. Rollback bằng cách quay lại phiên bản frontend trước change; không có migration dữ liệu hoặc thay đổi backend.
