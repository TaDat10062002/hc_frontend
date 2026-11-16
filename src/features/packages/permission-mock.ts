import type { PermissionModule } from "./types";

// Dữ liệu giao diện mẫu, dựa trên các nhóm quyền hiện có của hệ thống.
export const permissionModules: PermissionModule[] = [
  {
    code: "user",
    name: "Người dùng",
    permissions: [
      { code: "user.read", name: "Xem người dùng" },
      { code: "user.invite", name: "Mời người dùng" },
      { code: "user.change_role", name: "Đổi vai trò người dùng" },
      { code: "user.change_status", name: "Đổi trạng thái người dùng" },
    ],
  },
  {
    code: "category",
    name: "Danh mục",
    permissions: [
      { code: "category.read", name: "Xem danh mục" },
      { code: "category.create", name: "Tạo danh mục" },
      { code: "category.update", name: "Sửa danh mục" },
      { code: "category.delete", name: "Xóa mềm danh mục" },
      { code: "category.restore", name: "Khôi phục danh mục" },
    ],
  },
  {
    code: "section",
    name: "Chuyên mục",
    permissions: [
      { code: "section.read", name: "Xem chuyên mục" },
      { code: "section.create", name: "Tạo chuyên mục" },
      { code: "section.update", name: "Sửa chuyên mục" },
      { code: "section.delete", name: "Xóa mềm chuyên mục" },
      { code: "section.restore", name: "Khôi phục chuyên mục" },
    ],
  },
  {
    code: "article",
    name: "Bài viết",
    permissions: [
      { code: "article.create", name: "Tạo bài viết" },
      { code: "article.read.own", name: "Xem bài viết của mình" },
      { code: "article.read.all", name: "Xem mọi bài viết" },
      { code: "article.update.own", name: "Sửa bài viết của mình" },
      { code: "article.update.all", name: "Sửa mọi bài viết" },
      { code: "article.preview.own", name: "Xem trước bài viết của mình" },
      { code: "article.preview.all", name: "Xem trước mọi bài viết" },
      { code: "article.delete.own", name: "Xóa mềm bài viết của mình" },
      { code: "article.delete.all", name: "Xóa mềm mọi bài viết" },
      { code: "article.restore", name: "Khôi phục bài viết" },
      { code: "article.publish", name: "Xuất bản hoặc gỡ xuất bản bài viết" },
    ],
  },
  {
    code: "review",
    name: "Duyệt bài",
    permissions: [
      {
        code: "review.submit.own",
        name: "Gửi hoặc rút duyệt bài viết của mình",
      },
      { code: "review.submit.all", name: "Gửi hoặc rút duyệt mọi bài viết" },
      { code: "review.queue.read", name: "Xem hàng đợi duyệt bài" },
      { code: "review.decide", name: "Duyệt hoặc từ chối bài viết" },
    ],
  },
  {
    code: "media",
    name: "Thư viện media",
    permissions: [
      { code: "media.upload", name: "Tải media lên" },
      { code: "media.read", name: "Xem và sử dụng media" },
      { code: "media.delete.own", name: "Xóa media của mình" },
      { code: "media.delete.all", name: "Xóa mọi media" },
    ],
  },
  {
    code: "settings",
    name: "Cài đặt",
    permissions: [
      { code: "tenant_settings.update", name: "Cập nhật cài đặt Helpcenter" },
    ],
  },
  {
    code: "child_tenant",
    name: "Tenant con",
    permissions: [
      {
        code: "child_tenant.permissions.read",
        name: "Xem phân quyền tenant con",
      },
      {
        code: "child_tenant.permissions.manage",
        name: "Quản lý phân quyền tenant con",
      },
    ],
  },
];
