import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { getErrorMessage, isApiError } from "@/shared/errors";
import { tenantRegistrationsService } from "../services/tenant-registrations.service";
import type {
  CreateRegistrationPayload,
  RegistrationStatus,
  TenantRegistration,
} from "../types";
import { useRegistrationsList } from "./use-registrations-list";

export function useRegistrationsPage() {
  const formDialogRef = useRef<HTMLDialogElement>(null);
  const deleteDialogRef = useRef<HTMLDialogElement>(null);
  const deleteRequestRef = useRef(false);
  const packageRequestRef = useRef(false);
  const cancelRequestRef = useRef(false);
  const reactivateRequestRef = useRef(new Set<string>());
  const [reactivatingIds, setReactivatingIds] = useState<string[]>([]);
  const [cancelTarget, setCancelTarget] = useState<TenantRegistration | null>(null);
  const [cancelling, setCancelling] = useState(false);
  const [cancelError, setCancelError] = useState<string | null>(null);
  const [packageTarget, setPackageTarget] = useState<TenantRegistration | null>(null);
  const [changingPackageId, setChangingPackageId] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState<RegistrationStatus | null>(null);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [formOpen, setFormOpen] = useState(false);
  const [registration, setRegistration] = useState<TenantRegistration | null>(
    null,
  );
  const [loadingDetailId, setLoadingDetailId] = useState<string | null>(null);
  const [deleteTargets, setDeleteTargets] = useState<TenantRegistration[]>([]);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [activationTarget, setActivationTarget] =
    useState<TenantRegistration | null>(null);
  const { data, displayData, loading, refreshing, error, retry } =
    useRegistrationsList({ page, limit: 5, search, status });
  const selectedRegistrations = (data?.items ?? []).filter(
    (item) => item.status === "PENDING" && selectedIds.includes(item.id),
  );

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
    if (data && page > Math.max(1, data.pagination.totalPages))
      setPage(Math.max(1, data.pagination.totalPages));
  }, [data, page]);

  useEffect(() => {
    if (!data) return;
    const validIds = new Set(
      data.items
        .filter((item) => item.status === "PENDING")
        .map((item) => item.id),
    );
    setSelectedIds((current) => {
      const next = current.filter((id) => validIds.has(id));
      return next.length === current.length ? current : next;
    });
  }, [data]);

  async function openDetail(item: TenantRegistration) {
    if (loadingDetailId) return;
    setLoadingDetailId(item.id);
    try {
      const detail = await tenantRegistrationsService.findOne(item.id);
      setRegistration(detail);
      setFormOpen(true);
    } catch (cause: unknown) {
      if (isApiError(cause) && cause.status === 404) {
        toast.error("Đăng ký không còn tồn tại.");
        retry();
      } else toast.error(getErrorMessage(cause));
    } finally {
      setLoadingDetailId(null);
    }
  }

  async function changePackage(item: TenantRegistration) {
    if (packageRequestRef.current || item.status !== "ACTIVE") return;
    if (item.package.code !== "HC_PRO" && item.package.code !== "HC_FREE") return;
    packageRequestRef.current = true;
    setChangingPackageId(item.id);
    try {
      if (item.package.code === "HC_PRO") await tenantRegistrationsService.downgrade(item.id);
      else await tenantRegistrationsService.upgrade(item.id);
      toast.success("Đã chuyển gói đăng ký.");
      setPackageTarget(null);
      retry();
    } catch (cause: unknown) {
      toast.error(getErrorMessage(cause));
    } finally {
      packageRequestRef.current = false;
      setChangingPackageId(null);
    }
  }

  async function cancelRegistration() {
    if (!cancelTarget || cancelRequestRef.current) return;
    cancelRequestRef.current = true;
    setCancelling(true);
    setCancelError(null);
    try {
      await tenantRegistrationsService.cancel(cancelTarget.id);
      setCancelTarget(null);
      setSelectedIds([]);
      retry();
      toast.success("Đã hủy đăng ký gói.");
    } catch (cause: unknown) {
      setCancelError(getErrorMessage(cause));
    } finally {
      cancelRequestRef.current = false;
      setCancelling(false);
    }
  }

  async function reactivateRegistration(item: TenantRegistration) {
    if (item.status !== "CANCELLED" || reactivateRequestRef.current.has(item.id)) return;
    reactivateRequestRef.current.add(item.id);
    setReactivatingIds((ids) => [...ids, item.id]);
    try {
      await tenantRegistrationsService.reactivate(item.id);
      retry();
      toast.success("Đã khôi phục trạng thái đăng ký.");
    } catch (cause: unknown) {
      toast.error(getErrorMessage(cause));
    } finally {
      reactivateRequestRef.current.delete(item.id);
      setReactivatingIds((ids) => ids.filter((id) => id !== item.id));
    }
  }

  async function create(payload: CreateRegistrationPayload) {
    await tenantRegistrationsService.create(payload);
    setPage(1);
    setStatus(null);
    setSearchInput("");
    setSearch("");
    setSelectedIds([]);
    retry();
    toast.success("Đã tạo đăng ký đang chờ.");
  }

  async function update(id: string, packageId: string) {
    await tenantRegistrationsService.update(id, packageId);
    retry();
    toast.success("Đã đổi gói đăng ký.");
  }

  function openDelete() {
    if (selectedRegistrations.length === 0 || deleteRequestRef.current) return;
    setDeleteTargets([...selectedRegistrations]);
    setDeleteError(null);
    deleteDialogRef.current?.showModal();
  }

  async function deleteRegistration() {
    if (deleteTargets.length === 0 || deleteRequestRef.current) return;
    deleteRequestRef.current = true;
    setDeleting(true);
    setDeleteError(null);
    try {
      const { count } = await tenantRegistrationsService.deleteMany(
        deleteTargets.map((item) => item.id),
      );
      deleteDialogRef.current?.close();
      setDeleteTargets([]);
      setSelectedIds([]);
      if (
        count === deleteTargets.length &&
        displayData?.items.length === count &&
        page > 1
      )
        setPage(page - 1);
      else retry();
      if (count === deleteTargets.length)
        toast.success(
          `Đã xóa cứng ${count} đăng ký. Tenant và gói vẫn được giữ nguyên.`,
        );
      else
        toast.error(
          `Đã xóa ${count}/${deleteTargets.length} đăng ký. Danh sách sẽ được tải lại để bạn kiểm tra.`,
        );
    } catch (cause: unknown) {
      setDeleteError(getErrorMessage(cause));
    } finally {
      deleteRequestRef.current = false;
      setDeleting(false);
    }
  }

  return {
    cancelTarget,
    cancelling,
    cancelError,
    closeCancel: () => { if (!cancelRequestRef.current) { setCancelTarget(null); setCancelError(null); } },
    confirmCancel: () => void cancelRegistration(),
    packageTarget,
    changingPackageId,
    closePackageChange: () => setPackageTarget(null),
    confirmPackageChange: () => { if (packageTarget) void changePackage(packageTarget); },
    error,
    retry,
    toolbarProps: {
      status,
      searchValue: searchInput,
      onStatusChange: (value: RegistrationStatus | null) => {
        setStatus(value);
        setPage(1);
        setSelectedIds([]);
      },
      onSearchChange: (value: string) => {
        setSearchInput(value);
        setSelectedIds([]);
      },
      onSearchClear: () => {
        setSearchInput("");
        setSearch("");
        setPage(1);
        setSelectedIds([]);
      },
      selectedCount: selectedRegistrations.length,
      onDelete: openDelete,
      onCreate: () => {
        setRegistration(null);
        setFormOpen(true);
      },
    },
    tableProps: {
      reactivatingIds,
      onReactivate: (item: TenantRegistration) => void reactivateRegistration(item),
      onCancelRegistration: (item: TenantRegistration) => { setCancelError(null); setCancelTarget(item); },
      changingPackageId,
      onChangePackage: (item: TenantRegistration) => setPackageTarget(item),
      rows: error ? [] : (displayData?.items ?? []),
      pagination: error ? null : (displayData?.pagination ?? null),
      loading,
      refreshing,
      hasError: Boolean(error),
      loadingDetailId,
      selectedIds,
      onToggleSelection: (ids: string[], checked: boolean) =>
        setSelectedIds((current) => {
          const next = new Set(current);
          for (const id of ids) {
            if (checked) next.add(id);
            else next.delete(id);
          }
          return [...next];
        }),
      onPageChange: (nextPage: number) => {
        setPage(nextPage);
        setSelectedIds([]);
      },
      onView: (item: TenantRegistration) => void openDetail(item),
      onActivate: (item: TenantRegistration) => setActivationTarget(item),
    },
    formProps: {
      dialogRef: formDialogRef,
      isOpen: formOpen,
      registration,
      onClose: () => {
        setFormOpen(false);
        setRegistration(null);
      },
      onCreate: create,
      onUpdate: update,
      onRetry: retry,
    },
    deleteProps: {
      dialogRef: deleteDialogRef,
      registrations: deleteTargets,
      deleting,
      error: deleteError,
      onConfirm: () => void deleteRegistration(),
      onClose: () => {
        setDeleteTargets([]);
        setDeleteError(null);
      },
      onRetry: retry,
    },
    activationTarget,
    closeActivation: () => setActivationTarget(null),
    onActivated: () => {
      setSelectedIds([]);
      retry();
    },
  };
}
