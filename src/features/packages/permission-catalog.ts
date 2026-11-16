import type { CatalogItem, PermissionModule } from "./types";

const groupNames: Record<string, string> = {
  user: "Người dùng",
  category: "Danh mục",
  section: "Chuyên mục",
  article: "Bài viết",
  review: "Duyệt bài",
  media: "Thư viện media",
  settings: "Cài đặt",
  child_tenant: "Tenant con",
};

export function groupPermissionCatalog(items: CatalogItem[]): PermissionModule[] {
  const groups = new Map<string, PermissionModule>();

  for (const item of [...items].sort((a, b) => a.displayOrder - b.displayOrder)) {
    let group = groups.get(item.groupCode);
    if (!group) {
      group = {
        code: item.groupCode,
        name: groupNames[item.groupCode] ?? item.groupCode,
        permissions: [],
      };
      groups.set(item.groupCode, group);
    }
    group.permissions.push({ code: item.code, name: item.name });
  }

  return [...groups.values()];
}

export function togglePermissionCodes(
  selectedCodes: string[],
  catalogCodes: string[],
  codes: string[],
  checked: boolean,
): string[] {
  const allowed = new Set(catalogCodes);
  const next = new Set(selectedCodes.filter((code) => allowed.has(code)));
  for (const code of codes) {
    if (!allowed.has(code)) continue;
    if (checked) next.add(code);
    else next.delete(code);
  }
  return [...next];
}
