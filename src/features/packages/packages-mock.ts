import type { PackageRow } from "./types";

export const samplePackages: PackageRow[] = [
  {
    code: "BASIC",
    name: "Cơ bản",
    description: "Gói dành cho nhóm nhỏ",
    maxUser: 5,
    status: "ACTIVE",
    created_at: "01/09/2026",
    updated_at: "12/11/2026",
    permissionCodes: ["user.read", "category.read", "section.read"],
  },
  {
    code: "PRO",
    name: "Chuyên nghiệp",
    description: "Gói dành cho nhóm đang phát triển",
    maxUser: 25,
    status: "ACTIVE",
    created_at: "15/08/2026",
    updated_at: "10/11/2026",
    permissionCodes: ["user.read", "user.invite", "article.create", "article.read.all"],
  },
  {
    code: "ENTERPRISE",
    name: "Doanh nghiệp",
    description: "Gói dành cho tổ chức lớn",
    maxUser: 100,
    status: "INACTIVE",
    created_at: "02/07/2026",
    updated_at: "05/11/2026",
    permissionCodes: ["user.read", "user.invite", "article.create", "article.read.all", "media.read"],
  },
];
