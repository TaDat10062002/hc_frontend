import { useEffect, useState } from "react";
import { getErrorCode } from "@/shared/errors/get-error-code";
import { getErrorMessage } from "@/shared/errors/messages-by-code";
import { tenantRbacService } from "../services/tenant-rbac.service";
import type { RoleListResponse } from "../types";

export function useRolesList(
  tenantId: string,
  page: number,
  search: string,
  itemsPerPage: number,
) {
  const [retryCount, setRetryCount] = useState(0);
  const queryKey = JSON.stringify([
    tenantId,
    page,
    search,
    itemsPerPage,
    retryCount,
  ]);
  const [result, setResult] = useState<{
    key: string;
    tenantId: string;
    data: RoleListResponse | null;
    error: string | null;
  }>({ key: "", tenantId: "", data: null, error: null });

  useEffect(() => {
    if (!tenantId) return;
    const controller = new AbortController();
    async function load() {
      try {
        const data = await tenantRbacService.list(
          tenantId,
          { page, items_per_page: itemsPerPage, ...(search ? { search } : {}) },
          controller.signal,
        );
        if (!controller.signal.aborted)
          setResult({ key: queryKey, tenantId, data, error: null });
      } catch (cause: unknown) {
        if (!controller.signal.aborted)
          setResult({
            key: queryKey,
            tenantId,
            data: null,
            error: getErrorMessage(getErrorCode(cause)),
          });
      }
    }
    void load();
  }, [tenantId, page, search, itemsPerPage, queryKey]);

  const isCurrent = Boolean(tenantId) && result.key === queryKey;
  // Giữ trang trước trong lúc tải, nhưng không bao giờ hiển thị dữ liệu của tenant khác.
  const displayData =
    tenantId && result.tenantId === tenantId ? result.data : null;
  return {
    data: isCurrent ? result.data : null,
    displayData,
    loading: Boolean(tenantId) && !isCurrent && !displayData,
    error: isCurrent ? result.error : null,
    retry: () => setRetryCount((current) => current + 1),
  };
}
