import { useEffect, useRef, useState } from "react";
import { getErrorCode } from "@/shared/errors/get-error-code";
import { getErrorMessage } from "@/shared/errors/messages-by-code";
import { tenantsService } from "../services/tenants.service";
import type {
  TenantListResponse,
  TenantStatus,
  TenantStatusFilter,
} from "../types";

const MIN_LOADING_DURATION_MS = 600;

interface TenantsListOptions {
  page: number;
  limit: number;
  status: TenantStatusFilter;
  search: string;
}

export function useTenantsList({
  page,
  limit,
  status,
  search,
}: TenantsListOptions) {
  const [retryCount, setRetryCount] = useState(0);
  const hasFinishedFirstLoad = useRef(false);
  const queryKey = JSON.stringify([page, limit, status, search, retryCount]);
  const [result, setResult] = useState<{
    key: string;
    data: TenantListResponse | null;
    error: string | null;
  }>({ key: "", data: null, error: null });

  useEffect(() => {
    const controller = new AbortController();
    let cancelled = false;
    let loadingTimer: number | undefined;
    const startedAt = performance.now();
    const isFirstLoad = !hasFinishedFirstLoad.current;

    async function load() {
      try {
        const data = await tenantsService.list(
          {
            page,
            items_per_page: limit,
            ...(status ? { status } : {}),
            ...(search ? { search } : {}),
          },
          controller.signal,
        );
        if (!cancelled) {
          const finishLoading = () => {
            hasFinishedFirstLoad.current = true;
            setResult({ key: queryKey, data, error: null });
          };
          const remaining = isFirstLoad
            ? Math.max(
                0,
                MIN_LOADING_DURATION_MS - (performance.now() - startedAt),
              )
            : 0;
          if (remaining > 0) {
            loadingTimer = window.setTimeout(finishLoading, remaining);
          } else {
            finishLoading();
          }
        }
      } catch (cause: unknown) {
        if (cancelled) return;
        hasFinishedFirstLoad.current = true;
        setResult((current) => ({
          key: queryKey,
          data: current.data,
          error: getErrorMessage(getErrorCode(cause)),
        }));
      }
    }

    void load();
    return () => {
      cancelled = true;
      window.clearTimeout(loadingTimer);
      // Keep the previous response available while the next query loads.
    };
  }, [page, limit, status, search, queryKey]);

  function retry() {
    setRetryCount((current) => current + 1);
  }

  function updateDisplayedStatus(id: string, status: TenantStatus) {
    setResult((current) => ({
      ...current,
      data: current.data
        ? {
            ...current.data,
            items: current.data.items.map((item) =>
              item.id === id ? { ...item, status } : item,
            ),
          }
        : null,
    }));
  }

  const isCurrent = result.key === queryKey;
  const error = isCurrent ? result.error : null;
  return {
    data: isCurrent && !error ? result.data : null,
    displayData: result.data,
    loading: !hasFinishedFirstLoad.current && !error,
    error,
    retry,
    updateDisplayedStatus,
  };
}
