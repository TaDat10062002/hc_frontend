import { toastApiError, toastErrorMessage } from "@/shared/errors/toast-api-error";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { toast } from "sonner";
import axios from "axios";
import { isApiError } from "@/shared/errors";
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
  const [itemsPerPage, setItemsPerPage] = useState(5);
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
      limit: itemsPerPage,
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
      if (!axios.isCancel(cause))
        toastApiError(cause);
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

  // Xóa các gói đã chọn bằng một yêu cầu và tải lại danh sách sau đó.
  async function deleteSelected() {
    if (deleteRequestRef.current || selectedPackages.length === 0) return;
    const targets = [...selectedPackages];
    deleteRequestRef.current = true;
    setIsDeleting(true);
    setDeleteError(null);
    try {
      const { count } = await packagesService.deleteMany(
        targets.map((item) => item.id),
      );
      retry();
      if (count === targets.length) {
        setSelectedIds([]);
        deleteDialogRef.current?.close();
        toast.success(`Đã xóa ${count} gói.`);
      } else {
        const message = `Đã xóa ${count}/${targets.length} gói. ${targets.length - count} gói chưa xóa; danh sách sẽ được cập nhật để bạn kiểm tra.`;
        setDeleteError(message);
        toastErrorMessage(message);
      }
    } catch (cause: unknown) {
      if (!axios.isCancel(cause))
        toastApiError(cause);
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
        toastApiError(cause);
        retry();
      } else {
        if (!axios.isCancel(cause))
          toastApiError(cause);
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

  function changeItemsPerPage(value: number) {
    setItemsPerPage(value);
    changePage(1);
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
      itemsPerPage,
      onItemsPerPageChange: changeItemsPerPage,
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
