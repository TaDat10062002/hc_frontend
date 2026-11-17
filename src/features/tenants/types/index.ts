export type TenantStatus = "ACTIVE" | "INACTIVE" | "DELETED";
export type TenantStatusFilter = TenantStatus | null;

export interface Tenant {
  id: string;
  name: string;
  email: string;
  slug: string;
  status: TenantStatus;
  packageId: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface TenantPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasPrevious: boolean;
  hasNext: boolean;
}

export interface TenantListResponse {
  items: Tenant[];
  pagination: TenantPagination;
}

export interface ListTenantsQuery {
  page: number;
  limit: number;
  status?: TenantStatus;
  search?: string;
}

export interface TenantPayload {
  name: string;
  email: string;
  slug: string;
  packageId: string | null;
}

export interface TenantFormFields {
  name: string;
  email: string;
  slug: string;
}

export interface ApiResponse<T> {
  success: true;
  data: T;
  message: string;
}
