import { api } from "@/lib/api";
import type { CatalogItem } from "@/features/packages/types";
import type { ApiResponse, ListRolesCursorQuery, RoleCursorResponse, BulkRolePayload, CreateRolePayload, ListRolesQuery, RoleDetail, RoleListResponse, UpdateRolePayload } from "../types";

const tenantPath = (tenantId: string) => `/tenants/${encodeURIComponent(tenantId)}`;
const rolesPath = (tenantId: string) => `${tenantPath(tenantId)}/roles`;
const rolePath = (tenantId: string, id: string) => `${rolesPath(tenantId)}/${encodeURIComponent(id)}`;

export const tenantRbacService = {
  async permissions(tenantId: string, signal?: AbortSignal) {
    const { data } = await api.get<ApiResponse<{ items: CatalogItem[] }>>(`${tenantPath(tenantId)}/permissions`, { signal });
    return data.data.items;
  },
  async list(tenantId: string, query: ListRolesQuery, signal?: AbortSignal) {
    const { data } = await api.get<ApiResponse<RoleListResponse>>(rolesPath(tenantId), { params: query, signal });
    return data.data;
  },
  async listCursor(tenantId: string, query: ListRolesCursorQuery, signal?: AbortSignal) {
    const { data } = await api.get<ApiResponse<RoleCursorResponse>>(`${rolesPath(tenantId)}/cursor`, { params: query, signal });
    return data.data;
  },
  async findOne(tenantId: string, id: string) {
    const { data } = await api.get<ApiResponse<RoleDetail>>(rolePath(tenantId, id));
    return data.data;
  },
  async create(tenantId: string, payload: CreateRolePayload) {
    const { data } = await api.post<ApiResponse<RoleDetail>>(rolesPath(tenantId), payload);
    return data.data;
  },
  async update(tenantId: string, id: string, payload: UpdateRolePayload) {
    const { data } = await api.patch<ApiResponse<RoleDetail>>(rolePath(tenantId, id), payload);
    return data.data;
  },
  async deleteMany(tenantId: string, ids: string[]) {
    const { data } = await api.delete<ApiResponse<{ deletedCount: number }>>(rolesPath(tenantId), { data: { ids } });
    return data.data;
  },
  async assign(tenantId: string, payload: BulkRolePayload) {
    const { data } = await api.post<ApiResponse<{ assignedCount: number }>>(`${rolesPath(tenantId)}/bulk-assign`, payload);
    return data.data;
  },
  async unassign(tenantId: string, payload: BulkRolePayload) {
    const { data } = await api.post<ApiResponse<{ unassignedCount: number }>>(`${rolesPath(tenantId)}/bulk-unassign`, payload);
    return data.data;
  },
};
