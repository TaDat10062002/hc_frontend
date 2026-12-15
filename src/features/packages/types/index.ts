export interface ApiResponse<T> {
  success: true;
  data: T;
  message: string;
}

export type PackageStatus = "ACTIVE" | "INACTIVE";

export interface PackageSummary {
  id: string;
  code: string;
  name: string;
  description: string | null;
  maxUsers: number;
  status: PackageStatus;
  createdAt: string;
  updatedAt: string;
}

export interface PackageDetail extends PackageSummary {
  permissionCodes: string[];
}

export interface PackagePagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasPrevious: boolean;
  hasNext: boolean;
}

export interface PackageListResponse {
  items: PackageSummary[];
  pagination: PackagePagination;
}

export interface ListPackagesQuery {
  page?: number;
  items_per_page?: number;
  status?: PackageStatus;
  search?: string;
}

export interface PackagePayload {
  code: string;
  name: string;
  description?: string | null;
  maxUsers: number;
  permissionCodes: string[];
}

export type { CatalogItem } from "@/shared/components/permission-matrix/types";

export interface PackageRow {
  code: string;
  name: string;
  description: string;
  maxUser: number;
  status: PackageStatus;
  created_at: string;
  updated_at: string;
  permissionCodes: string[];
}

export type PackageStatusFilter = PackageStatus | null;

export interface PackageFormFields {
  code: string;
  name: string;
  description: string;
  maxUsers: number;
  permissionCodes: string[];
}

