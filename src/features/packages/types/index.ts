export interface PackageRow {
  code: string;
  name: string;
  description: string;
  maxUser: number;
  status: "ACTIVE" | "INACTIVE";
  created_at: string;
  updated_at: string;
  permissionCodes: string[];
}

export type PackageStatusFilter = "ACTIVE" | "INACTIVE" | null;
export type PackageSortField = "created_at" | "updated_at";
export type PackageSort = { field: PackageSortField; direction: "asc" | "desc" } | null;

export interface CreatePackageFields {
  code: string;
  name: string;
  description: string;
  maxUser: number;
  permissionCodes: string[];
}

export interface PermissionItem {
  code: string;
  name: string;
}

export interface PermissionModule {
  code: string;
  name: string;
  permissions: PermissionItem[];
}
