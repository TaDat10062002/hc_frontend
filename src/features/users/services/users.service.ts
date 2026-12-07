import { api } from "@/lib/api";
import type { ApiResponse, CreateUserPayload, ListUsersQuery, UpdateUserPayload, User, UserListResponse } from "../types";

const path = (id: string) => `/users/${encodeURIComponent(id)}`;
export const usersService = {
  async list(query: ListUsersQuery, signal?: AbortSignal) {
    const { data } = await api.get<ApiResponse<UserListResponse>>("/users", { params: query, signal });
    return data.data;
  },
  async findOne(id: string, signal?: AbortSignal) {
    const { data } = await api.get<ApiResponse<User>>(path(id), { signal });
    return data.data;
  },
  async create(payload: CreateUserPayload) {
    const { data } = await api.post<ApiResponse<User>>("/users", payload);
    return data.data;
  },
  async update(id: string, payload: UpdateUserPayload) {
    const { data } = await api.patch<ApiResponse<User>>(path(id), payload);
    return data.data;
  },
  async setStatus(id: string, status: "ACTIVE" | "INACTIVE") {
    const { data } = await api.patch<ApiResponse<User>>(`${path(id)}/status`, { status });
    return data.data;
  },
  async bulkDelete(ids: string[]) {
    const { data } = await api.post<ApiResponse<{ deletedCount: number }>>(
      "/users/bulk-delete", { ids },
    );
    return data.data;
  },
  async bulkRestore(ids: string[]) {
    const { data } = await api.post<ApiResponse<{ restoredCount: number }>>(
      "/users/bulk-restore", { ids },
    );
    return data.data;
  },
  async password(id: string, newPassword: string) {
    const { data } = await api.patch<ApiResponse<{ success: boolean }>>(`${path(id)}/password`, { newPassword });
    return data.data;
  },
};
