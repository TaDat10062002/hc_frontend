import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { isApiError } from "@/shared/errors";
import { toastApiError } from "@/shared/errors/toast-api-error";
import type { Tenant } from "@/features/tenants/types";
import { usersService } from "../services/users.service";
import {
  createPayload,
  emptyFilters,
  filterErrors,
  updatePayload,
} from "../user-utils";
import { useUsersList } from "./use-users-list";
import type {
  ListUsersQuery,
  User,
  UserActionTarget,
  UserFilters,
  UserFormFields,
} from "../types";

export function useUsersPage() {
  const [filters, setFilters] = useState<UserFilters>({ ...emptyFilters });
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(5);
  const [form, setForm] = useState<{ user: User | null } | null>(null);
  const [action, setAction] = useState<UserActionTarget | null>(null);
  const [passwordUser, setPasswordUser] = useState<User | null>(null);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [bulkTargets, setBulkTargets] = useState<User[] | null>(null);
  const [bulkAction, setBulkAction] = useState<"delete" | "restore">("delete");
  const [tenantLabels, setTenantLabels] = useState<Record<string, string>>({});
  const detailRequest = useRef<AbortController | null>(null);
  const busy = useRef(false);
  const errors = filterErrors(filters);
  const valid = Object.keys(errors).length === 0;
  const query: ListUsersQuery = {
    page,
    items_per_page: itemsPerPage,
    ...(search ? { search } : {}),
    ...(filters.status ? { status: filters.status } : {}),
    ...(filters.tenant_id ? { tenant_id: filters.tenant_id } : {}),
  };
  const list = useUsersList(query, valid);
  const disabled = !list.data || list.loading || list.refreshing;

  useEffect(() => {
    const timer = window.setTimeout(() => setSearch(filters.search.trim()), 400);
    return () => window.clearTimeout(timer);
  }, [filters.search]);

  useEffect(() => {
    if (list.data && page > Math.max(1, list.data.pagination.totalPages))
      setPage(Math.max(1, list.data.pagination.totalPages));
  }, [list.data, page]);
  useEffect(() => () => detailRequest.current?.abort(), []);
  useEffect(() => {
    if (!list.data) return;
    const available = new Set(list.data.items.map((user) => user.id));
    setSelectedIds((current) => current.filter((id) => available.has(id)));
  }, [list.data]);
  function toggleSelection(ids: string[], checked: boolean) {
    if (disabled) return;
    const available = new Set(list.data?.items.map((user) => user.id));
    setSelectedIds((current) => {
      const next = new Set(current);
      for (const id of ids) {
        if (checked && available.has(id) && next.size < 100) next.add(id);
        else if (!checked) next.delete(id);
      }
      return [...next];
    });
  }
  function changePage(next: number) {
    setSelectedIds([]);
    setPage(next);
  }
  function changeItemsPerPage(value: number) {
    setItemsPerPage(value);
    changePage(1);
  }
  function openBulkDelete() {
    if (disabled) return;
    const targets =
      list.data?.items.filter(
        (user) => selectedIds.includes(user.id) && user.status !== "DELETED",
      ) ?? [];
    if (targets.length) {
      setBulkAction("delete");
      setBulkTargets(targets);
    }
  }
  function openBulkRestore() {
    if (disabled) return;
    const targets =
      list.data?.items.filter(
        (user) => selectedIds.includes(user.id) && user.status === "DELETED",
      ) ?? [];
    if (targets.length) {
      setBulkAction("restore");
      setBulkTargets(targets);
    }
  }
  const selectedUsers =
    list.data?.items.filter((user) => selectedIds.includes(user.id)) ?? [];
  const deleteCount = selectedUsers.filter(
    (user) => user.status !== "DELETED",
  ).length;
  const restoreCount = selectedUsers.filter(
    (user) => user.status === "DELETED",
  ).length;
  async function confirmBulkAction() {
    if (!bulkTargets || !bulkTargets.length || bulkTargets.length > 100) return;
    await mutate(
      async () => {
        const ids = bulkTargets.map((user) => user.id);
        const count =
          bulkAction === "restore"
            ? (await usersService.bulkRestore(ids)).restoredCount
            : (await usersService.bulkDelete(ids)).deletedCount;
        if (count !== bulkTargets.length) {
          list.retry();
          throw new Error(
            "Số user đã xử lý không khớp. Vui lòng tải lại danh sách để kiểm tra.",
          );
        }
      },
      bulkAction === "restore"
        ? `Đã khôi phục ${bulkTargets.length} user về Hoạt động.`
        : `Đã xóa mềm ${bulkTargets.length} user.`,
      () => {
        setSelectedIds([]);
        setBulkTargets(null);
      },
    );
  }

  const rememberTenants = useCallback((items: Tenant[]) => {
    setTenantLabels((current) => {
      const next = { ...current };
      let changed = false;
      for (const tenant of items) {
        const label = `${tenant.name} · ${tenant.email}`;
        if (next[tenant.id] !== label) {
          next[tenant.id] = label;
          changed = true;
        }
      }
      return changed ? next : current;
    });
  }, []);
  function resetFilters() {
    setSelectedIds([]);
    setFilters({ ...emptyFilters });
    setSearch("");
    setPage(1);
  }
  function changeFilter(field: keyof UserFilters, value: string) {
    setSelectedIds([]);
    setFilters((current) => ({
      ...current,
      [field]: field === "tenant_id" ? value.trim().toLowerCase() : value,
    }));
    setPage(1);
  }
  async function openDetail(user: User) {
    if (disabled || detailRequest.current) return;
    const controller = new AbortController();
    detailRequest.current = controller;
    try {
      const details = await usersService.findOne(user.id, controller.signal);
      if (!controller.signal.aborted) setForm({ user: details });
    } catch (cause: unknown) {
      if (!controller.signal.aborted) {
        toastApiError(cause);
        if (isApiError(cause) && cause.status === 404) list.retry();
      }
    } finally {
      if (detailRequest.current === controller) detailRequest.current = null;
    }
  }
  // List refresh has its own error state; a committed mutation remains successful.
  async function mutate(
    operation: () => Promise<unknown>,
    success: string,
    close: () => void,
  ) {
    if (busy.current) return;
    busy.current = true;
    try {
      await operation();
      close();
      toast.success(success);
      list.retry();
    } catch (cause: unknown) {
      if (isApiError(cause) && cause.status === 404) list.retry();
      throw cause;
    } finally {
      busy.current = false;
    }
  }
  async function saveUser(values: UserFormFields) {
    if (!form) return;
    const { user } = form;
    if (user) {
      if (user.status === "DELETED" && user.role !== "ADMIN") return;
      const payload = updatePayload(user, values);
      if (!Object.keys(payload).length) return;
      await mutate(
        () => usersService.update(user.id, payload),
        "Đã cập nhật user.",
        () => setForm(null),
      );
      return;
    }
    await mutate(
      () => usersService.create(createPayload(values)),
      "Đã tạo user ACTIVE.",
      () => {
        setForm(null);
        resetFilters();
      },
    );
  }
  async function confirmAction() {
    if (!action) return;
    const { user } = action;
    await mutate(
      () =>
        usersService.setStatus(
          user.id,
          user.status === "ACTIVE" ? "INACTIVE" : "ACTIVE",
        ),
      "Đã cập nhật trạng thái user.",
      () => setAction(null),
    );
  }
  async function savePassword(password: string) {
    if (!passwordUser || passwordUser.status === "DELETED") return;
    await mutate(
      () => usersService.password(passwordUser.id, password),
      "Đã đặt lại mật khẩu. Mật khẩu mới áp dụng cho lần đăng nhập tiếp theo.",
      () => setPasswordUser(null),
    );
  }
  return {
    filters,
    errors,
    valid,
    page,
    setPage,
    changePage,
    itemsPerPage,
    changeItemsPerPage,
    selectedIds,
    toggleSelection,
    bulkTargets,
    bulkAction,
    deleteCount,
    restoreCount,
    openBulkDelete,
    openBulkRestore,
    confirmBulkAction,
    closeBulkDelete: () => setBulkTargets(null),
    list,
    disabled,
    form,
    action,
    passwordUser,
    tenantLabels,
    rememberTenants,
    changeFilter,
    resetFilters,
    openDetail,
    saveUser,
    confirmAction,
    savePassword,
    openCreate: () => {
      detailRequest.current?.abort();
      detailRequest.current = null;
      setForm({ user: null });
    },
    closeForm: () => setForm(null),
    closeAction: () => setAction(null),
    closePassword: () => setPasswordUser(null),
    openAction: (target: UserActionTarget) => {
      if (!disabled) setAction(target);
    },
    restoreFromDetail: (user: User) => {
      setForm(null);
      setBulkAction("restore");
      setBulkTargets([user]);
    },
    openPassword: (user: User) => {
      if (!disabled && user.status !== "DELETED") setPasswordUser(user);
    },
  };
}
