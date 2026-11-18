import { api } from "@/lib/api";
import type {
  ApiResponse,
  ListPackagesQuery,
  PackageDetail,
  PackageListResponse,
  PackagePayload,
  PackageStatus,
} from "../types";

const packagePath = (id: string) => `/packages/${encodeURIComponent(id)}`;

export const packagesService = {
  async list(query: ListPackagesQuery, signal?: AbortSignal) {
    const { data } = await api.get<ApiResponse<PackageListResponse>>(
      "/packages",
      {
        params: query,
        signal,
      },
    );
    return data.data;
  },

  async create(payload: PackagePayload) {
    const { data } = await api.post<ApiResponse<PackageDetail>>(
      "/packages",
      payload,
    );
    return data.data;
  },

  async findOne(id: string) {
    const { data } = await api.get<ApiResponse<PackageDetail>>(packagePath(id));
    return data.data;
  },

  async update(id: string, payload: PackagePayload) {
    const { data } = await api.put<ApiResponse<PackageDetail>>(
      packagePath(id),
      payload,
    );
    return data.data;
  },

  async updateStatus(id: string, status: PackageStatus) {
    const { data } = await api.patch<ApiResponse<PackageDetail>>(
      `${packagePath(id)}/status`,
      { status },
    );
    return data.data;
  },

  async delete(id: string) {
    const { data } = await api.delete<ApiResponse<{ id: string }>>(
      packagePath(id),
    );
    return data.data;
  },

  async deleteMany(selectedIds: string[]) {
    const { data } = await api.delete<ApiResponse<{ count: number }>>(
      "/packages/bulk",
      { data: { selectedIds } },
    );
    return data.data;
  },
};
