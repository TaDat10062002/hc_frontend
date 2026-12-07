import { useEffect, useState } from "react";
import { getErrorCode } from "@/shared/errors/get-error-code";
import { getErrorMessage } from "@/shared/errors/messages-by-code";
import { systemPermissionsService } from "../services/system-permissions.service";
import type { CatalogItem } from "../types";

export function usePermissionCatalog(active: boolean) {
  const [catalog, setCatalog] = useState<CatalogItem[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    if (!active || catalog !== null) return;

    let cancelled = false;
    setError(null);

    async function loadCatalog() {
      try {
        const items = await systemPermissionsService.list();
        if (cancelled) return;
        setCatalog(items);
        setError(null);
      } catch (cause: unknown) {
        if (cancelled) return;
        setError(getErrorMessage(getErrorCode(cause)));
      }
    }

    void loadCatalog();

    return () => {
      cancelled = true;
    };
  }, [active, catalog, retryCount]);

  function retry() {
    setError(null);
    setRetryCount((current) => current + 1);
  }

  return {
    catalog,
    loading: active && catalog === null && !error,
    error,
    retry,
  };
}
