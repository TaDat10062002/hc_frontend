import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { getErrorMessage, isApiError } from "@/shared/errors";
import { deletePackagesSequentially } from "../delete-packages";
import { getPackageErrorMessage } from "../package-error";
import { packagesService } from "../services/packages.service";
import type {
  PackageDetail,
  PackagePayload,
  PackageStatusFilter,
  PackageSummary,
  PackageStatus,
} from "../types";
import { usePackagesList } from "./use-packages-list";

// Điều phối dữ liệu và các thao tác của trang quản lý gói.
export function usePackagesPage() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const deleteDialogRef = useRef<HTMLDialogElement>(null);
  const statusRequestRef = useRef<string | null>(null);
  const deleteRequestRef = useRef(false);
  const [formOpen, setFormOpen] = useState(false);
  const [status, setStatus] = useState<PackageStatusFilter>(null);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [editingPackage, setEditingPackage] = useState<PackageDetail | null>(
    null,
  );
  const [loadingDetailId, setLoadingDetailId] = useState<string | null>(null);
  const [changingStatusId, setChangingStatusId] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const { data, displayData, loading, error, retry, updateDisplayedStatus } =
    usePackagesList({
      page,
      limit: 5,
      status,
      search,
    });

  const selectedPackages = (data?.items ?? []).filter(
    (item) => item.status === "INACTIVE" && selectedIds.includes(item.id),
  );

  useLayoutEffect(() => {
    if (formOpen && !dialogRef.current?.open) {
      dialogRef.current?.showModal();
    }
  }, [formOpen, editingPackage]);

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
        .filter((item) => item.status === "INACTIVE")
        .map((item) => item.id),
    );
    setSelectedIds((current) => {
      const next = current.filter((id) => validIds.has(id));
      return next.length === current.length ? current : next;
    });
  }, [data]);

  function openCreate() {
    setEditingPackage(null);
    setFormOpen(true);
  }

  // Tạo gói, đặt lại bộ lọc và tải lại danh sách.
  async function createPackage(payload: PackagePayload) {
    await packagesService.create(payload);
    setSearchInput("");
    setSearch("");
    setStatus(null);
    setPage(1);
    setSelectedIds([]);
    retry();
    toast.success("Đã tạo gói thành công.");
  }

  // Lưu thay đổi của gói rồi tải lại danh sách.
  async function updatePackage(id: string, payload: PackagePayload) {
    await packagesService.update(id, payload);
    retry();
    toast.success("Đã cập nhật gói thành công.");
  }

  // Cập nhật trạng thái hiển thị ngay và hoàn tác nếu API báo lỗi.
  async function updatePackageStatus(item: PackageSummary) {
    if (statusRequestRef.current) return;
    const nextStatus: PackageStatus =
      item.status === "ACTIVE" ? "INACTIVE" : "ACTIVE";
    statusRequestRef.current = item.id;
    setChangingStatusId(item.id);
    updateDisplayedStatus(item.id, nextStatus);
    try {
      await packagesService.updateStatus(item.id, nextStatus);
      setSelectedIds((current) => current.filter((id) => id !== item.id));
      retry();
      toast.success(
        nextStatus === "ACTIVE"
          ? "Đã kích hoạt gói."
          : "Đã ngừng hoạt động gói.",
      );
    } catch (cause: unknown) {
      updateDisplayedStatus(item.id, item.status);
      toast.error(getPackageErrorMessage(cause));
    } finally {
      statusRequestRef.current = null;
      setChangingStatusId(null);
    }
  }

  function openDelete() {
    if (selectedPackages.length === 0 || deleteRequestRef.current) return;
    setDeleteError(null);
    deleteDialogRef.current?.showModal();
  }

  // Xóa tuần tự các gói đã chọn và giữ lại gói xóa thất bại.
  async function deleteSelected() {
    if (deleteRequestRef.current || selectedPackages.length === 0) return;
    const targets = [...selectedPackages];
    deleteRequestRef.current = true;
    setIsDeleting(true);
    setDeleteError(null);
    try {
      const { succeeded, failed } = await deletePackagesSequentially(targets);
      const failedIds = new Set(failed.map((item) => item.id));
      setSelectedIds([...failedIds]);
      retry();
      if (failed.length === 0) {
        deleteDialogRef.current?.close();
        toast.success(`Đã xóa ${succeeded} gói.`);
      } else {
        const message = `Đã xóa ${succeeded}/${targets.length} gói. ${failed.length} gói chưa xóa: ${failed.map((item) => `${item.code} (${item.reason})`).join("; ")}`;
        setDeleteError(message);
        toast.error(`Đã xóa ${succeeded} gói, ${failed.length} gói thất bại.`);
      }
    } finally {
      deleteRequestRef.current = false;
      setIsDeleting(false);
    }
  }

  // Tải chi tiết gói trước khi mở form xem hoặc chỉnh sửa.
  async function openEdit(item: PackageSummary) {
    if (loadingDetailId) return;
    setLoadingDetailId(item.id);
    try {
      const detail = await packagesService.findOne(item.id);
      setEditingPackage(detail);
      setFormOpen(true);
    } catch (cause: unknown) {
      if (isApiError(cause) && cause.status === 404) {
        toast.error("Gói không còn tồn tại.");
        retry();
      } else {
        toast.error(getErrorMessage(cause));
      }
    } finally {
      setLoadingDetailId(null);
    }
  }

  function changeStatus(nextStatus: PackageStatusFilter) {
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

  // Bật hoặc tắt lựa chọn cho các ID trên bảng.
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
      onEdit: (item: PackageSummary) => void openEdit(item),
      loadingDetailId,
      onChangeStatus: (item: PackageSummary) => void updatePackageStatus(item),
      changingStatusId,
    },
    formDialogProps: {
      dialogRef,
      isOpen: formOpen,
      editingPackage,
      onCreate: createPackage,
      onUpdate: updatePackage,
      onClose: () => {
        setFormOpen(false);
        setEditingPackage(null);
      },
    },
    deleteDialogProps: {
      dialogRef: deleteDialogRef,
      selectedPackages,
      deleting: isDeleting,
      error: deleteError,
      onConfirm: () => void deleteSelected(),
      onClose: () => setDeleteError(null),
    },
  };
}
