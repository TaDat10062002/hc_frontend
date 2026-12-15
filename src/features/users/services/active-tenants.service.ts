import { api } from "@/lib/api";
import type { ActiveTenantsResponse, ApiResponse } from "../types";

export const activeTenantsService = {
  async list(cursor?: string, signal?: AbortSignal) {
    const { data } = await api.get<ApiResponse<ActiveTenantsResponse>>("/tenants/active", {
      params: { items_per_page: 100, ...(cursor ? { cursor } : {}) }, signal,
    });
    return data.data;
  },
};
