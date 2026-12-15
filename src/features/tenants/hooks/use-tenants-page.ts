import { toastApiError, toastErrorMessage } from "@/shared/errors/toast-api-error";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { isApiError } from "@/shared/errors";
import { tenantsService } from "../services/tenants.service";
import type {
  Tenant,
  TenantPayload,
  TenantStatus,
  TenantStatusFilter,
} from "../types";
import { useTenantsList } from "./use-tenants-list";

export function useTenantsPage() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const deleteDialogRef = useRef<HTMLDialogElement>(null);
  const statusRequestRef = useRef<string | null>(null);
  const restoreRequestRef = useRef<string | null>(null);
  const deleteRequestRef = useRef(false);
  const [formOpen, setFormOpen] = useState(false);
  const [status, setStatus] = useState<TenantStatusFilter>(null);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(5);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [editingTenant, setEditingTenant] = useState<Tenant | null>(null);
  const [loadingDetailId, setLoadingDetailId] = useState<string | null>(null);
  const [changingStatusId, setChangingStatusId] = useState<string | null>(null);
  const [restoringId, setRestoringId] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const { data, displayData, loading, error, retry, updateDisplayedStatus } =
    useTenantsList({ page, limit: itemsPerPage, status, search });

  const selectedTenants = (data?.items ?? []).filter(
    (item) => item.status !== "DELETED" && selectedIds.includes(item.id),
  );

  useLayoutEffect(() => {
    if (formOpen && !dialogRef.current?.open) dialogRef.current?.showModal();
  }, [formOpen, editingTenant]);

  useEffect(() => {
    const nextSearch = searchInput.trim();
    if (nextSearch === search) return;
    const timeout = window.setTimeout(() => {
      setSearch(nextSearch);
      setPage(1);
    }, 400);
    return () => window.clearTimeout(timeout);
  }, [searchInput, search]);

  useEffect(() => {
    if (data && page > Math.max(1, data.pagination.totalPages)) {
      setPage(Math.max(1, data.pagination.totalPages));
    }
  }, [data, page]);

  useEffect(() => {
    if (!data) return;
    const validIds = new Set(
      data.items
        .filter((item) => item.status !== "DELETED")
        .map((item) => item.id),
    );
    setSelectedIds((current) => {
      const next = current.filter((id) => validIds.has(id));
      return next.length === current.length ? current : next;
    });
  }, [data]);

  function openCreate() {
    setEditingTenant(null);
    setFormOpen(true);
  }

  async function createTenant(payload: TenantPayload) {
    await tenantsService.create(payload);
    setSearchInput("");
    setSearch("");
    setStatus(null);
    setPage(1);
    setSelectedIds([]);
    retry();
    toast.success("Đã tạo tenant.");
  }

  async function updateTenant(id: string, payload: TenantPayload) {
    await tenantsService.update(id, payload);
    retry();
    toast.success("Đã cập nhật tenant.");
  }

  async function openEdit(item: Tenant) {
    if (loadingDetailId) return;
    setLoadingDetailId(item.id);
    try {
      const detail = await tenantsService.findOne(item.id);
      setEditingTenant(detail);
      setFormOpen(true);
    } catch (cause: unknown) {
      if (isApiError(cause) && cause.status === 404) {
        toastApiError(cause);
        retry();
      } else {
        toastApiError(cause);
      }
    } finally {
      setLoadingDetailId(null);
    }
  }

  async function updateTenantStatus(item: Tenant) {
    if (item.status === "DELETED" || statusRequestRef.current) return;
    const nextStatus: TenantStatus =
      item.status === "ACTIVE" ? "INACTIVE" : "ACTIVE";
    statusRequestRef.current = item.id;
    setChangingStatusId(item.id);
    updateDisplayedStatus(item.id, nextStatus);
    try {
      const updated = await tenantsService.updateStatus(item.id, nextStatus);
      setSelectedIds((current) => current.filter((id) => id !== item.id));
      retry();
      toast.success(
        updated.status === "EXCEEDED"
          ? "Tenant vẫn vượt giới hạn người dùng của gói."
          : nextStatus === "ACTIVE"
          ? "Đã kích hoạt tenant."
          : "Đã ngừng hoạt động tenant.",
      );
    } catch (cause: unknown) {
      updateDisplayedStatus(item.id, item.status);
      toastApiError(cause);
    } finally {
      statusRequestRef.current = null;
      setChangingStatusId(null);
    }
  }

  async function restoreTenant(item: Tenant) {
    if (item.status !== "DELETED" || restoreRequestRef.current) return;
    restoreRequestRef.current = item.id;
    setRestoringId(item.id);
    try {
      await tenantsService.restore(item.id);
      retry();
      toast.success("Đã khôi phục tenant về trạng thái Ngừng hoạt động.");
    } catch (cause: unknown) {
      toastApiError(cause);
    } finally {
      restoreRequestRef.current = null;
      setRestoringId(null);
    }
  }

  function openDelete() {
    if (selectedTenants.length === 0 || deleteRequestRef.current) return;
    setDeleteError(null);
    deleteDialogRef.current?.showModal();
  }

  async function deleteSelected() {
    if (deleteRequestRef.current || selectedTenants.length === 0) return;
    const targets = [...selectedTenants];
    deleteRequestRef.current = true;
    setIsDeleting(true);
    setDeleteError(null);
    try {
      const { count } = await tenantsService.deleteMany(
        targets.map((item) => item.id),
      );
      retry();
      if (count === targets.length) {
        setSelectedIds([]);
        deleteDialogRef.current?.close();
        toast.success(`Đã xóa mềm ${count} tenant.`);
      } else {
        const message = `Đã xóa mềm ${count}/${targets.length} tenant. ${targets.length - count} tenant chưa xóa; danh sách sẽ được cập nhật để bạn kiểm tra.`;
        setDeleteError(message);
        toastErrorMessage(message);
      }
    } catch (cause: unknown) {
      toastApiError(cause);
    } finally {
      deleteRequestRef.current = false;
      setIsDeleting(false);
    }
  }

  function changeStatus(nextStatus: TenantStatusFilter) {
    setStatus(nextStatus);
    setPage(1);
    setSelectedIds([]);
  }

  function changeSearch(nextSearch: string) {
    setSearchInput(nextSearch);
    setSelectedIds([]);
  }

  function clearSearch() {
    setSearchInput("");
    setSearch("");
    setPage(1);
    setSelectedIds([]);
  }

  function changePage(nextPage: number) {
    setPage(nextPage);
    setSelectedIds([]);
  }

  function changeItemsPerPage(value: number) {
    setItemsPerPage(value);
    changePage(1);
  }

  function toggleSelection(ids: string[], checked: boolean) {
    setSelectedIds((current) => {
      const next = new Set(current);
      for (const id of ids) {
        if (checked) next.add(id);
        else next.delete(id);
      }
      return [...next];
    });
  }

  return {
    error,
    retry,
    toolbarProps: {
      searchValue: searchInput,
      onSearchChange: changeSearch,
      onSearchClear: clearSearch,
      status,
      onStatusChange: changeStatus,
      selectedCount: selectedIds.length,
      onCreate: openCreate,
      onDelete: openDelete,
    },
    tableProps: {
      rows: displayData?.items ?? [],
      pagination: displayData?.pagination ?? null,
      loading,
      hasError: Boolean(error),
      selectedIds,
      onToggleSelection: toggleSelection,
      onPageChange: changePage,
      itemsPerPage,
      onItemsPerPageChange: changeItemsPerPage,
      onEdit: (item: Tenant) => void openEdit(item),
      loadingDetailId,
      onChangeStatus: (item: Tenant) => void updateTenantStatus(item),
      changingStatusId,
      onRestore: (item: Tenant) => void restoreTenant(item),
      restoringId,
    },
    formDialogProps: {
      dialogRef,
      editingTenant,
      onCreate: createTenant,
      onUpdate: updateTenant,
      onClose: () => {
        setFormOpen(false);
        setEditingTenant(null);
      },
    },
    deleteDialogProps: {
      dialogRef: deleteDialogRef,
      selectedTenants,
      deleting: isDeleting,
      error: deleteError,
      onConfirm: () => void deleteSelected(),
      onClose: () => setDeleteError(null),
    },
  };
}
