import { useEffect, useRef, useState } from "react";
import { usersService } from "../services/users.service";
import { userError } from "../user-utils";
import type { ListUsersQuery, UserListResponse } from "../types";

const MIN_LOADING_DURATION_MS = 600;

export function useUsersList(query: ListUsersQuery, enabled = true) {
  const [retryCount, setRetryCount] = useState(0);
  const finished = useRef(false);
  const key = JSON.stringify([query, retryCount, enabled]);
  const [result, setResult] = useState<{
    key: string;
    data: UserListResponse | null;
    error: string | null;
  }>({ key: "", data: null, error: null });
  useEffect(() => {
    if (!enabled) return;
    const controller = new AbortController();
    let cancelled = false;
    let loadingTimer: number | undefined;
    const startedAt = performance.now();
    const firstLoad = !finished.current;
    const [requestQuery] = JSON.parse(key) as [ListUsersQuery];
    async function load() {
      try {
        const data = await usersService.list(requestQuery, controller.signal);
        if (!cancelled) {
          const finishLoading = () => {
            finished.current = true;
            setResult({ key, data, error: null });
          };
          const remaining = firstLoad
            ? Math.max(
                0,
                MIN_LOADING_DURATION_MS - (performance.now() - startedAt),
              )
            : 0;
          if (remaining > 0)
            loadingTimer = window.setTimeout(finishLoading, remaining);
          else finishLoading();
        }
      } catch (cause: unknown) {
        if (!cancelled) {
          finished.current = true;
          setResult((current) => ({
            key,
            data: current.data,
            error: userError(cause),
          }));
        }
      }
    }
    void load();
    return () => {
      cancelled = true;
      window.clearTimeout(loadingTimer);
    };
  }, [key, enabled]);
  const current = result.key === key;
  return {
    data: enabled && current && !result.error ? result.data : null,
    displayData: enabled && (!current || !result.error) ? result.data : null,
    loading: enabled && !finished.current,
    refreshing: enabled && finished.current && !current,
    error: current ? result.error : null,
    retry: () => setRetryCount((count) => count + 1),
  };
}
