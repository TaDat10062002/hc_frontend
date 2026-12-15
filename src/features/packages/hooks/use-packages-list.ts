import { useEffect, useRef, useState } from "react";
import { getErrorCode } from "@/shared/errors/get-error-code";
import { getErrorMessage } from "@/shared/errors/messages-by-code";
import { packagesService } from "../services/packages.service";
import type {
  PackageListResponse,
  PackageStatus,
  PackageStatusFilter,
} from "../types";

const MIN_LOADING_DURATION_MS = 600;

interface PackagesListOptions {
  page: number;
  limit: number;
  status: PackageStatusFilter;
  search: string;
}

export function usePackagesList({
  page,
  limit,
  status,
  search,
}: PackagesListOptions) {
  const [retryCount, setRetryCount] = useState(0);
  const hasFinishedFirstLoad = useRef(false);
  const queryKey = JSON.stringify([page, limit, status, search, retryCount]);
  const [result, setResult] = useState<{
    key: string;
    data: PackageListResponse | null;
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
        const result = await packagesService.list(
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
            setResult({
              key: queryKey,
              data: result,
              error: null,
            });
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
        if (!cancelled) {
          hasFinishedFirstLoad.current = true;
          setResult((current) => ({
            key: queryKey,
            data: current.data,
            error: getErrorMessage(getErrorCode(cause)),
          }));
        }
      }
    }

    void load();
    return () => {
      cancelled = true;
      window.clearTimeout(loadingTimer);
      // controller.abort();
    };
  }, [page, limit, status, search, queryKey]);

  function retry() {
    setRetryCount((current) => current + 1);
  }

  function updateDisplayedStatus(id: string, status: PackageStatus) {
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
