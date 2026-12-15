# Quản lý role của tenant (`/roles`)

Dành cho SUPERADMIN.

## Luồng

1. Chọn tenant ACTIVE. Khi chưa chọn, không gọi API role và không tạo được role. Đổi tenant sẽ xóa từ khóa, lựa chọn và về trang 1.
2. Danh sách: 5 role mỗi trang, tìm theo code hoặc tên (debounce 400ms, tối đa 150 ký tự).
3. Tạo / sửa: bấm "Tạo role" hoặc bấm vào code. Khi sửa chỉ gửi trường đã đổi; không đổi gì thì không gửi request.
4. Xóa một hoặc nhiều role sau khi xác nhận. Một role đang được dùng thì cả lô không bị xóa.
5. Nút "User": chọn tối đa 100 user rồi gán hoặc gỡ role. Lựa chọn được giữ khi chuyển trang, bị xóa khi đổi từ khóa hoặc trạng thái.

## API

| Thao tác | Request |
|---|---|
| Quyền của tenant | `GET /tenants/:tenant_id/permissions` |
| Danh sách | `GET /tenants/:tenant_id/roles?page&items_per_page=5&search` |
| Chi tiết / tạo / sửa | `GET .../roles/:id`, `POST .../roles`, `PATCH .../roles/:id` |
| Xóa | `DELETE .../roles` với `{ ids }` |
| Gán / gỡ | `POST .../roles/bulk-assign`, `bulk-unassign` với `{ role_id, user_ids }` |
| Danh sách user | `GET /users?tenant_id&search&status&page&items_per_page=5` |

## Giới hạn

- Chỉ quản lý được tenant ACTIVE.
- Dialog user không lọc được riêng người đang giữ role; chỉ hiển thị code role hiện tại, nên role tenant trùng code với role hệ thống sẽ nhìn giống nhau.
- User ADMIN không hiển thị. Việc lọc làm ở FE sau khi phân trang, nên trang có ADMIN sẽ ít hơn 5 dòng.
- Trang users chưa xử lý riêng role tùy biến.
