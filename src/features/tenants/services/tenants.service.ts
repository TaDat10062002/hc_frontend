import { api } from "@/lib/api";
import type {
  ApiResponse,
  ListTenantsQuery,
  Tenant,
  TenantListResponse,
  TenantPayload,
} from "../types";

const tenantPath = (id: string) => `/tenants/${encodeURIComponent(id)}`;

export const tenantsService = {
  async list(query: ListTenantsQuery, signal?: AbortSignal) {
    const { data } = await api.get<ApiResponse<TenantListResponse>>(
      "/tenants",
      { params: query, signal },
    );
    return data.data;
  },
  async findOne(id: string) {
    const { data } = await api.get<ApiResponse<Tenant>>(tenantPath(id));
    return data.data;
  },
  async create(payload: TenantPayload) {
    const { data } = await api.post<ApiResponse<Tenant>>("/tenants", payload);
    return data.data;
  },
  async update(id: string, payload: TenantPayload) {
    const { data } = await api.put<ApiResponse<Tenant>>(
      tenantPath(id),
      payload,
    );
    return data.data;
  },
  async updateStatus(id: string, status: "ACTIVE" | "INACTIVE") {
    const { data } = await api.patch<ApiResponse<Tenant>>(
      `${tenantPath(id)}/status`,
      { status },
    );
    return data.data;
  },
  async delete(id: string) {
    const { data } = await api.delete<ApiResponse<Tenant>>(tenantPath(id));
    return data.data;
  },
  async deleteMany(selectedIds: string[]) {
    const { data } = await api.delete<ApiResponse<{ count: number }>>(
      "/tenants/bulk",
      { data: { selectedIds } },
    );
    return data.data;
  },
  async restore(id: string) {
    const { data } = await api.post<ApiResponse<Tenant>>(
      `${tenantPath(id)}/restore`,
    );
    return data.data;
  },
};
