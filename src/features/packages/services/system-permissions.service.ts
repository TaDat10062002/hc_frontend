import { api } from "@/lib/api";
import type { ApiResponse, CatalogItem } from "../types";

export const systemPermissionsService = {
  async list() {
    const { data } = await api.get<ApiResponse<CatalogItem[]>>(
      "/system-permissions",
    );
    return data.data;
  },
};
