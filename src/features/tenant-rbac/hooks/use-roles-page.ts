import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { isApiError } from "@/shared/errors";
import { toastApiError } from "@/shared/errors/toast-api-error";
import { TenantRbacErrorCode } from "../errors/error-codes";
import { tenantRbacService } from "../services/tenant-rbac.service";
import type {
  CreateRolePayload,
  Role,
  RoleDetail,
  UpdateRolePayload,
} from "../types";
import { useRolesList } from "./use-roles-list";

export function useRolesPage() {
  const deleteDialogRef = useRef<HTMLDialogElement>(null);
  const deletingRef = useRef(false);
  const detailRef = useRef(false);
  const tenantRef = useRef("");
  const [tenantId, setTenantId] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(5);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [form, setForm] = useState<{ role: RoleDetail | null } | null>(null);
  const [usersRole, setUsersRole] = useState<Role | null>(null);
  const [deleteTargets, setDeleteTargets] = useState<Role[]>([]);
  const [loadingDetailId, setLoadingDetailId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const { data, displayData, loading, error, retry } = useRolesList(
    tenantId,
    page,
    search,
    itemsPerPage,
  );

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
    if (!data) return;
    if (page > Math.max(1, data.pagination.totalPages))
      setPage(Math.max(1, data.pagination.totalPages));
    setSelectedIds((current) =>
      current.filter((id) => data.items.some((item) => item.id === id)),
    );
  }, [data, page]);

  function resetList() {
    setSearchInput("");
    setSearch("");
    setPage(1);
    setSelectedIds([]);
  }

  function changeTenant(id: string) {
    if (id === tenantId) return;
    tenantRef.current = id;
    setTenantId(id);
    resetList();
  }

  async function openEdit(role: Role) {
    if (detailRef.current) return;
    detailRef.current = true;
    setLoadingDetailId(role.id);
    try {
      const detail = await tenantRbacService.findOne(tenantId, role.id);
      if (tenantRef.current === tenantId) setForm({ role: detail });
    } catch (cause: unknown) {
      toastApiError(cause);
      if (isApiError(cause) && cause.status === 404) retry();
    } finally {
      detailRef.current = false;
      setLoadingDetailId(null);
    }
  }

  async function createRole(payload: CreateRolePayload) {
    await tenantRbacService.create(tenantId, payload);
    resetList();
    retry();
    toast.success("Đã tạo role.");
  }

  async function updateRole(id: string, payload: UpdateRolePayload) {
    try {
      await tenantRbacService.update(tenantId, id, payload);
    } catch (cause: unknown) {
      if (
        isApiError(cause) &&
        cause.code === TenantRbacErrorCode.ROLE_NOT_FOUND
      )
        retry();
      throw cause;
    }
    retry();
    toast.success("Đã cập nhật role.");
  }

  function openDelete(targets: Role[]) {
    if (!targets.length || deletingRef.current) return;
    setDeleteTargets(targets);
    deleteDialogRef.current?.showModal();
  }

  async function confirmDelete() {
    if (deletingRef.current || !deleteTargets.length) return;
    deletingRef.current = true;
    setDeleting(true);
    try {
      const { deletedCount } = await tenantRbacService.deleteMany(
        tenantId,
        deleteTargets.map((role) => role.id),
      );
      setSelectedIds([]);
      deleteDialogRef.current?.close();
      retry();
      toast.success(`Đã xóa ${deletedCount} role.`);
    } catch (cause: unknown) {
      toastApiError(cause);
      if (
        isApiError(cause) &&
        cause.code === TenantRbacErrorCode.ROLE_NOT_FOUND
      )
        retry();
    } finally {
      deletingRef.current = false;
      setDeleting(false);
    }
  }

  const rows = displayData?.items ?? [];

  return {
    tenantId,
    error,
    retry,
    toolbarProps: {
      tenantId,
      onTenantChange: changeTenant,
      searchValue: searchInput,
      onSearchChange: (value: string) => {
        setSearchInput(value);
        setSelectedIds([]);
      },
      selectedCount: selectedIds.length,
      onCreate: () => setForm({ role: null }),
      onDelete: () =>
        openDelete(rows.filter((role) => selectedIds.includes(role.id))),
    },
    tableProps: {
      hasTenant: Boolean(tenantId),
      rows,
      pagination: displayData?.pagination ?? null,
      loading,
      hasError: Boolean(error),
      selectedIds,
      loadingDetailId,
      onToggleSelection: (ids: string[], checked: boolean) =>
        setSelectedIds((current) =>
          checked
            ? [...new Set([...current, ...ids])]
            : current.filter((id) => !ids.includes(id)),
        ),
      onPageChange: (next: number) => {
        setPage(next);
        setSelectedIds([]);
      },
      itemsPerPage,
      onItemsPerPageChange: (value: number) => {
        setItemsPerPage(value);
        setPage(1);
        setSelectedIds([]);
      },
      onEdit: (role: Role) => void openEdit(role),
      onManageUsers: setUsersRole,
      onDelete: (role: Role) => openDelete([role]),
    },
    form,
    closeForm: () => setForm(null),
    createRole,
    updateRole,
    usersRole,
    closeUsers: () => setUsersRole(null),
    deleteDialogProps: {
      dialogRef: deleteDialogRef,
      roles: deleteTargets,
      deleting,
      onConfirm: () => void confirmDelete(),
      onClose: () => setDeleteTargets([]),
    },
  };
}
