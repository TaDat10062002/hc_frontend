# Quản lý đăng ký gói

Trang Đăng ký gói dành cho SUPERADMIN giữ các luồng sau:

| Luồng | Thao tác trên giao diện | API |
| --- | --- | --- |
| Kích hoạt gói ban đầu | Nút kích hoạt cho đăng ký `PENDING`; chỉ `HC_PRO` có hai ô chọn ngày bắt buộc; `HC_FREE` không hiển thị ô ngày và gửi `{}` | `POST /api/v1/tenant-registrations/:id/active` |
| Nâng Free → Pro | Nút Up to Pro cho đăng ký `ACTIVE/HC_FREE`; modal bắt buộc chọn ngày bắt đầu và kết thúc, gửi `started_at`, `ended_at` dạng ISO 8601 | `POST /api/v1/tenant-registrations/:id/upgrade` |
| Hạ Pro → Free | Giữ modal xác nhận cũ, không chọn ngày và không gửi body; BE đặt ngày bắt đầu bằng thời điểm hiện tại, ngày kết thúc null | `POST /api/v1/tenant-registrations/:id/downgrade` |

Sau thành công, tải lại danh sách từ backend. Khi backend từ chối hạ gói vì vượt giới hạn user, hiển thị lỗi API; không tự đổi gói hoặc xóa user.

Ngày của Pro được gửi ở 00:00 theo múi giờ thiết bị, chuyển thành ISO 8601; ngày bắt đầu không được sau ngày kết thúc. Kết quả kích hoạt Free có ngày `null`, hiển thị “Không áp dụng”.

Quy tắc chọn ngày áp dụng cả kích hoạt Pro ban đầu và nâng Free → Pro. Modal upgrade giữ dữ liệu đã nhập nếu API lỗi; chặn xác nhận khi thiếu ngày hoặc ngày bắt đầu sau ngày kết thúc. Body upgrade dùng snake_case; body kích hoạt ban đầu giữ camelCase.

Giữ nguyên tạo, xem, sửa gói và xóa cứng đăng ký `PENDING`. Bộ lọc và type chỉ hỗ trợ hai trạng thái `PENDING`, `ACTIVE`; đăng ký `ACTIVE` được xem chỉ đọc trong form chi tiết.

Khi tạo đăng ký mới cho tenant đã có đăng ký, API trả `409`: FE hiển thị toast đỏ “Tenant này đã đăng ký gói, không thể tạo thêm đăng ký mới.” ngay trong modal. Giữ form để chọn tenant khác; không hiển thị khối lỗi kèm nút “Tải lại danh sách” cho trường hợp này.
