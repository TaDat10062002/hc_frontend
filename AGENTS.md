# STRICTMODE

- Không bao giờ tự ý sửa nghiệp vụ khi yêu cầu chưa rõ ràng.
- Khi yêu cầu còn mơ hồ, thiếu thông tin hoặc ý tưởng chưa rõ ràng, bắt buộc phải đặt câu hỏi xác nhận trước khi thực hiện.
- Không tự suy đoán hay tự bổ sung logic nghiệp vụ ngoài phạm vi yêu cầu. Chỉ thay đổi đúng phần đã được xác nhận.
- Không sửa nghiệp vụ, logic gọi API trên FE (endpoint, payload, cách xử lý response, thứ tự gọi API, v.v.).
- Không sửa logic state của FE (cấu trúc state, luồng cập nhật state, store, hook quản lý state, v.v.).

# Hướng dẫn giao diện Frontend

- Tái sử dụng các component shadcn/ui có sẵn trong `src/components/ui` khi xây dựng giao diện. Khi cần thêm component shadcn/ui, hãy thêm theo cấu hình hiện có của dự án thay vì tự tạo component thay thế dùng một lần.
- Giữ giao diện responsive và dễ truy cập (accessible), bao gồm label, focus bàn phím và phản hồi cho các thao tác trên form.

# Cấu trúc thư mục feature

Mỗi chức năng nằm trong một thư mục `feature` riêng, chứa toàn bộ code liên quan đến chức năng đó:

- `components/`: các component liên quan đến chức năng.
- `hooks/`: quản lý các React hook của chức năng.
- `services/`: quản lý các lệnh gọi API.
- `types/`: quản lý toàn bộ type của chức năng, bao gồm type cho form UI, table UI, v.v.
