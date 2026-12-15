import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { usersService } from "@/features/users/services/users.service";
import type { UserListResponse, UserStatusFilterValue } from "@/features/users/types";
import { getErrorCode } from "@/shared/errors/get-error-code";
import { getErrorMessage } from "@/shared/errors/messages-by-code";
import { toastApiError } from "@/shared/errors/toast-api-error";
import { tenantRbacService } from "../services/tenant-rbac.service";
import type { RoleUsersState, RoleUsersTab } from "../types";

const MAX_SELECTED = 100;

export function useRoleUsers(tenantId: string, roleId: string) {
  const busyRef = useRef(false);
  const [tab, setTab] = useState<RoleUsersTab>("assigned");
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<UserStatusFilterValue | "">("");
  const [page, setPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(MAX_SELECTED);
  const [reload, setReload] = useState(0);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [busy, setBusy] = useState<RoleUsersState["busy"]>(null);
  const queryKey = JSON.stringify([tab, page, search, status, itemsPerPage, reload]);
  const [result, setResult] = useState<{
    key: string;
    data: UserListResponse | null;
    error: string | null;
  }>({ key: "", data: null, error: null });

  useEffect(() => {
    const next = searchInput.trim();
    if (next === search) return;
    const timeout = window.setTimeout(() => {
      setSearch(next);
      setPage(1);
    }, 400);
    return () => window.clearTimeout(timeout);
  }, [searchInput, search]);

  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      try {
        const data = await usersService.list(
          {
            tenant_id: tenantId,
            page,
            items_per_page: itemsPerPage,
            ...(search ? { search } : {}),
            // Tab unassigned chỉ lấy user đang hoạt động.
            ...(tab === "assigned"
              ? { role_id: roleId, ...(status ? { status } : {}) }
              : { exclude_role_id: roleId, status: "ACTIVE" as const }),
          },
          controller.signal,
        );
        if (controller.signal.aborted) return;
        // Bỏ user ADMIN: không được gán hoặc gỡ role.
        const items = data.items.filter(
          (user) => String(user.role) !== "ADMIN",
        );
        setResult({ key: queryKey, data: { ...data, items }, error: null });
        if (page > Math.max(1, data.pagination.totalPages))
          setPage(Math.max(1, data.pagination.totalPages));
      } catch (cause: unknown) {
        if (!controller.signal.aborted)
          setResult({
            key: queryKey,
            data: null,
            error: getErrorMessage(getErrorCode(cause)),
          });
      }
    }
    void load();
  }, [tenantId, roleId, tab, page, search, status, itemsPerPage, queryKey]);

  function toggle(ids: string[], checked: boolean) {
    setSelectedIds((current) =>
      checked
        ? [...new Set([...current, ...ids])].slice(0, MAX_SELECTED)
        : current.filter((id) => !ids.includes(id)),
    );
  }

  async function apply(action: "assign" | "unassign") {
    if (busyRef.current || !selectedIds.length) return;
    busyRef.current = true;
    setBusy(action);
    const payload = { role_id: roleId, user_ids: selectedIds };
    try {
      if (action === "assign") {
        const { assignedCount } = await tenantRbacService.assign(
          tenantId,
          payload,
        );
        toast.success(`Đã gán role cho ${assignedCount} user.`);
      } else {
        const { unassignedCount } = await tenantRbacService.unassign(
          tenantId,
          payload,
        );
        toast.success(`Đã gỡ role khỏi ${unassignedCount} user.`);
      }
      setSelectedIds([]);
      setReload((current) => current + 1);
    } catch (cause: unknown) {
      toastApiError(cause);
    } finally {
      busyRef.current = false;
      setBusy(null);
    }
  }

  const isCurrent = result.key === queryKey;
  return {
    tab,
    changeTab: (value: RoleUsersTab) => {
      setTab(value);
      setPage(1);
      setSelectedIds([]);
    },
    search: searchInput,
    status,
    users: isCurrent ? (result.data?.items ?? []) : [],
    pagination: isCurrent ? (result.data?.pagination ?? null) : null,
    loading: !isCurrent,
    error: isCurrent ? result.error : null,
    selectedIds,
    busy,
    maxSelected: MAX_SELECTED,
    changeSearch: (value: string) => {
      setSearchInput(value);
      setSelectedIds([]);
    },
    changeStatus: (value: UserStatusFilterValue | "") => {
      setStatus(value);
      setPage(1);
      setSelectedIds([]);
    },
    changePage: setPage,
    itemsPerPage,
    changeItemsPerPage: (value: number) => {
      setItemsPerPage(value);
      setPage(1);
      setSelectedIds([]);
    },
    retry: () => setReload((current) => current + 1),
    toggle,
    assign: () => void apply("assign"),
    unassign: () => void apply("unassign"),
  };
}
