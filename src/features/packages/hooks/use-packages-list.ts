import { useEffect, useState } from "react";
import { getErrorMessage } from "@/shared/errors";
import { packagesService } from "../services/packages.service";
import type { PackageListResponse, PackageStatusFilter } from "../types";

interface PackagesListOptions {
  page: number;
  limit: number;
  status: PackageStatusFilter;
  code: string;
}

export function usePackagesList({
  page,
  limit,
  status,
  code,
}: PackagesListOptions) {
  const [retryCount, setRetryCount] = useState(0);
  const queryKey = JSON.stringify([page, limit, status, code, retryCount]);
  const [result, setResult] = useState<{
    key: string;
    data: PackageListResponse | null;
    error: string | null;
    loading: boolean;
  }>({ key: "", data: null, error: null, loading: true });

  useEffect(() => {
    const controller = new AbortController();
    let cancelled = false;
    setResult({ key: queryKey, data: null, error: null, loading: true });

    async function load() {
      try {
        console.log("bvbvvbvbvbvbvb");
        const result = await packagesService.list(
          {
            page,
            limit,
            ...(status ? { status } : {}),
            ...(code ? { code } : {}),
          },
          controller.signal,
        );
        if (!cancelled)
          setResult({
            key: queryKey,
            data: result,
            error: null,
            loading: false,
          });
      } catch (cause: unknown) {
        console.log(cause);
        console.log("asxsxaxaxasxasx");
        if (!cancelled) {
          setResult({
            key: queryKey,
            data: null,
            error: getErrorMessage(cause),
            loading: false,
          });
        }
      }
    }

    void load();
    return () => {
      cancelled = true;
      // controller.abort();
    };
  }, [page, limit, status, code, queryKey]);

  function retry() {
    setRetryCount((current) => current + 1);
  }

  const current =
    result.key === queryKey
      ? result
      : { data: null, error: null, loading: true };
  return {
    data: current.data,
    loading: current.loading,
    error: current.error,
    retry,
  };
}
