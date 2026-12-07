import { useEffect, useState } from "react";
import { getErrorCode } from "@/shared/errors/get-error-code";
import { getErrorMessage } from "@/shared/errors/messages-by-code";
import { tenantRbacService } from "../services/tenant-rbac.service";
import type { TenantPermissionsState } from "../types";

export function useTenantPermissions(tenantId: string): TenantPermissionsState {
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState<Omit<TenantPermissionsState, "retry">>({
    catalog: null,
    loading: true,
    error: null,
  });

  useEffect(() => {
    const controller = new AbortController();
    setState({ catalog: null, loading: true, error: null });
    async function load() {
      try {
        const catalog = await tenantRbacService.permissions(
          tenantId,
          controller.signal,
        );
        if (!controller.signal.aborted)
          setState({ catalog, loading: false, error: null });
      } catch (cause: unknown) {
        if (!controller.signal.aborted)
          setState({
            catalog: null,
            loading: false,
            error: getErrorMessage(getErrorCode(cause)),
          });
      }
    }
    void load();
  }, [tenantId, attempt]);

  return { ...state, retry: () => setAttempt((current) => current + 1) };
}
