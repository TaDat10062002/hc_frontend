import { api } from "@/lib/api";
import type {
  ApiResponse,
  ActivateRegistrationPayload,
  ActivatedRegistration,
  CreateRegistrationPayload,
  ListRegistrationsQuery,
  RegistrationListResponse,
  TenantRegistration,
} from "../types";

const registrationPath = (id: string) =>
  `/tenant-registrations/${encodeURIComponent(id)}`;

export const tenantRegistrationsService = {
  async reactivate(id: string) {
    const { data } = await api.post<ApiResponse<TenantRegistration>>(`${registrationPath(id)}/reactivate`);
    return data.data;
  },
  async cancel(id: string) {
    const { data } = await api.post<ApiResponse<TenantRegistration>>(`${registrationPath(id)}/cancel`);
    return data.data;
  },
  async upgrade(id: string) {
    const { data } = await api.post<ApiResponse<TenantRegistration>>(`${registrationPath(id)}/upgrade`);
    return data.data;
  },
  async downgrade(id: string) {
    const { data } = await api.post<ApiResponse<TenantRegistration>>(`${registrationPath(id)}/downgrade`);
    return data.data;
  },
  async list(query: ListRegistrationsQuery, signal?: AbortSignal) {
    const { data } = await api.get<ApiResponse<RegistrationListResponse>>(
      "/tenant-registrations",
      { params: query, signal },
    );
    return data.data;
  },
  async findOne(id: string) {
    const { data } = await api.get<ApiResponse<TenantRegistration>>(
      registrationPath(id),
    );
    return data.data;
  },
  async create(payload: CreateRegistrationPayload) {
    const { data } = await api.post<ApiResponse<TenantRegistration>>(
      "/tenant-registrations",
      payload,
    );
    return data.data;
  },
  async update(id: string, packageId: string) {
    const { data } = await api.put<ApiResponse<TenantRegistration>>(
      registrationPath(id),
      { packageId },
    );
    return data.data;
  },
  async activate(id: string, payload: ActivateRegistrationPayload) {
    const { data } = await api.post<ApiResponse<ActivatedRegistration>>(
      `${registrationPath(id)}/active`,
      payload,
    );
    return data.data;
  },
  async deleteMany(selectedIds: string[]) {
    const { data } = await api.delete<ApiResponse<{ count: number }>>(
      "/tenant-registrations/bulk",
      { data: { selectedIds } },
    );
    return data.data;
  },
};
