export type RegistrationStatus = "PENDING" | "ACTIVE";

export interface RegistrationPackage {
  id: string;
  code: string;
  name: string;
  description: string | null;
  maxUsers: number;
}

export interface TenantRegistration {
  id: string;
  tenantId: string;
  tenantEmail: string;
  packageId: string;
  status: RegistrationStatus;
  startedAt: string | null;
  endedAt: string | null;
  createdAt: string;
  updatedAt: string;
  package: RegistrationPackage;
}

export interface RegistrationPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasPrevious: boolean;
  hasNext: boolean;
}

export interface RegistrationListResponse {
  items: TenantRegistration[];
  pagination: RegistrationPagination;
}

export interface ListRegistrationsQuery {
  page: number;
  items_per_page?: number;
  search?: string;
  status?: RegistrationStatus;
}

export interface CreateRegistrationPayload {
  tenantId: string;
  packageId: string;
}

export interface ActivateRegistrationPayload {
  startedAt?: string;
  endedAt?: string;
}

export interface UpgradeRegistrationPayload {
  started_at: string;
  ended_at: string;
}

export interface ActivatedRegistration {
  registration: TenantRegistration;
  admin: {
    id: string;
    name: string;
    email: string;
    tenantId: string;
    role: "ADMIN";
    status: "ACTIVE";
    createdAt: string;
    updatedAt: string;
    initialPassword: string;
  };
  permissions: {
    code: string;
    name: string;
    description: string;
    groupCode: string;
    displayOrder: number;
  }[];
}

export interface ApiResponse<T> {
  success: true;
  data: T;
  message: string;
}
