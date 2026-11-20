import { useCallback, useEffect, useRef, useState } from "react";
import { activeTenantsService } from "../services/active-tenants.service";
import { userError } from "../user-utils";
import type { Tenant } from "@/features/tenants/types";

export function useActiveTenants(enabled: boolean) {
  const [items, setItems] = useState<Tenant[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(true);
  const cursor = useRef<string | undefined>(undefined);
  const more = useRef(true);
  const pending = useRef(false);
  const generation = useRef(0);
  const controller = useRef<AbortController | null>(null);
  const loadMore = useCallback(async () => {
    if (!enabled || pending.current || !more.current) return;
    pending.current = true;
    const token = generation.current;
    const request = new AbortController();
    controller.current = request;
    setLoading(true);
    setError(null);
    try {
      const data = await activeTenantsService.list(
        cursor.current,
        request.signal,
      );
      if (token !== generation.current || request.signal.aborted) return;
      setItems((current) => [
        ...new Map(
          [...current, ...data.items].map((item) => [item.id, item]),
        ).values(),
      ]);
      cursor.current = data.nextCursor ?? undefined;
      more.current = data.hasMore && data.nextCursor !== null;
      setHasMore(more.current);
    } catch (cause: unknown) {
      if (token === generation.current && !request.signal.aborted)
        setError(userError(cause));
    } finally {
      if (token === generation.current) {
        pending.current = false;
        setLoading(false);
      }
    }
  }, [enabled]);
  useEffect(() => {
    generation.current++;
    cursor.current = undefined;
    more.current = true;
    pending.current = false;
    setItems([]);
    setHasMore(true);
    setError(null);
    setLoading(false);
    if (enabled) void loadMore();
    return () => {
      generation.current++;
      pending.current = false;
    };
  }, [enabled, loadMore]);
  return { items, loading, error, hasMore, loadMore };
}
