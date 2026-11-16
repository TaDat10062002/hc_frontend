import { useEffect, useState } from "react";
import { getErrorMessage } from "@/shared/errors";
import { tenantsService } from "../services/tenants.service";
import type { TenantListResponse, TenantStatusFilter } from "../types";

export function useTenantsList(page: number, status: TenantStatusFilter, search: string) {
  const [revision, setRevision] = useState(0);
  const [state, setState] = useState<{ data: TenantListResponse | null; loading: boolean; error: string | null }>({
    data: null,
    loading: true,
    error: null,
  });

  useEffect(() => {
    const controller = new AbortController();
    let active = true;
    tenantsService.list({ page, limit: 10, ...(status ? { status } : {}), ...(search ? { search } : {}) }, controller.signal)
      .then((data) => {
        if (active) setState({ data, loading: false, error: null });
      })
      .catch((error: unknown) => {
        if (active) setState({ data: null, loading: false, error: getErrorMessage(error) });
      });
    return () => {
      active = false;
      controller.abort();
    };
  }, [page, status, search, revision]);

  return {
    ...state,
    refresh: () => setRevision((current) => current + 1),
  };
}
