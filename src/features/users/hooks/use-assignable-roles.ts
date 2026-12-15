import { useEffect, useState } from "react";
import { tenantRbacService } from "@/features/tenant-rbac/services/tenant-rbac.service";
import type { AssignableRole } from "@/features/tenant-rbac/types";
import { getErrorCode } from "@/shared/errors/get-error-code";
import { getErrorMessage } from "@/shared/errors/messages-by-code";

export function useAssignableRoles(tenantId: string) {
  const [attempt, setAttempt] = useState(0);
  const key = JSON.stringify([tenantId, attempt]);
  const [result, setResult] = useState<{
    key: string;
    items: AssignableRole[];
    error: string | null;
  }>({ key: "", items: [], error: null });

  useEffect(() => {
    if (!tenantId) return;
    const controller = new AbortController();
    async function load() {
      try {
        const items: AssignableRole[] = [];
        let cursor: string | undefined;
        do {
          const page = await tenantRbacService.listCursor(
            tenantId,
            { items_per_page: 100, ...(cursor ? { cursor } : {}) },
            controller.signal,
          );
          items.push(...page.items);
          cursor = page.nextCursor ?? undefined;
        } while (cursor);
        if (!controller.signal.aborted)
          setResult({ key, items, error: null });
      } catch (cause: unknown) {
        if (!controller.signal.aborted)
          setResult({
            key,
            items: [],
            error: getErrorMessage(getErrorCode(cause)),
          });
      }
    }
    void load();
    return () => controller.abort();
  }, [tenantId, key]);

  const isCurrent = Boolean(tenantId) && result.key === key;
  return {
    items: isCurrent ? result.items : [],
    loading: Boolean(tenantId) && !isCurrent,
    error: isCurrent ? result.error : null,
    retry: () => setAttempt((current) => current + 1),
  };
}
