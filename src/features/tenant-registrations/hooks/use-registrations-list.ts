import { useEffect, useRef, useState } from "react";
import { getErrorCode } from "@/shared/errors/get-error-code";
import { getErrorMessage } from "@/shared/errors/messages-by-code";
import { tenantRegistrationsService } from "../services/tenant-registrations.service";
import type { RegistrationListResponse, RegistrationStatus } from "../types";

interface Options {
  page: number;
  limit: number;
  search: string;
  status: RegistrationStatus | null;
}

export function useRegistrationsList({ page, limit, search, status }: Options) {
  const [retryCount, setRetryCount] = useState(0);
  const firstLoadFinished = useRef(false);
  const key = JSON.stringify([page, limit, search, status, retryCount]);
  const [result, setResult] = useState<{
    key: string;
    data: RegistrationListResponse | null;
    error: string | null;
  }>({ key: "", data: null, error: null });

  useEffect(() => {
    const controller = new AbortController();
    let cancelled = false;
    async function load() {
      try {
        const data = await tenantRegistrationsService.list(
          {
            page,
            items_per_page: limit,
            ...(search ? { search } : {}),
            ...(status ? { status } : {}),
          },
          controller.signal,
        );
        if (!cancelled) {
          firstLoadFinished.current = true;
          setResult({ key, data, error: null });
        }
      } catch (cause: unknown) {
        if (!cancelled) {
          firstLoadFinished.current = true;
          setResult((current) => ({
            key,
            data: current.data,
            error: getErrorMessage(getErrorCode(cause)),
          }));
        }
      }
    }
    void load();
    return () => {
      cancelled = true;
      // controller.abort();
    };
  }, [page, limit, search, status, key]);

  const current = result.key === key;
  return {
    data: current && !result.error ? result.data : null,
    displayData: result.data,
    loading: !firstLoadFinished.current,
    refreshing: firstLoadFinished.current && !current,
    error: current ? result.error : null,
    retry: () => setRetryCount((value) => value + 1),
  };
}
