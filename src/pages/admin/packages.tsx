import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { DeletePackagesDialog } from "@/features/packages/components/delete-packages-dialog";
import { deletePackagesSequentially } from "@/features/packages/delete-packages";
import { PackageFormDialog } from "@/features/packages/components/package-form-dialog";
import { PackagesTable } from "@/features/packages/components/packages-table";
import { PackagesToolbar } from "@/features/packages/components/packages-toolbar";
import { usePackagesList } from "@/features/packages/hooks/use-packages-list";
import { getPackageErrorMessage } from "@/features/packages/package-error";
import { packagesService } from "@/features/packages/services/packages.service";
import type {
  PackageDetail,
  PackagePayload,
  PackageStatusFilter,
  PackageSummary,
  PackageStatus,
} from "@/features/packages/types";
import { getErrorMessage, isApiError } from "@/shared/errors";

export function PackagesPage() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const deleteDialogRef = useRef<HTMLDialogElement>(null);
  const statusRequestRef = useRef<string | null>(null);
  const deleteRequestRef = useRef(false);
  const [formOpen, setFormOpen] = useState(false);
  const [status, setStatus] = useState<PackageStatusFilter>(null);
  const [searchInput, setSearchInput] = useState("");
  const [code, setCode] = useState("");
  const [page, setPage] = useState(1);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [editingPackage, setEditingPackage] = useState<PackageDetail | null>(
    null,
  );
  const [loadingDetailId, setLoadingDetailId] = useState<string | null>(null);
  const [changingStatusId, setChangingStatusId] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const { data, loading, error, retry } = usePackagesList({
    page,
    limit: 5,
    status,
    code,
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
    const nextCode = searchInput.trim();
    if (nextCode === code) return;
    const timeout = window.setTimeout(() => {
      setCode(nextCode);
      setPage(1);
    }, 300);
    return () => window.clearTimeout(timeout);
  }, [searchInput, code]);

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

  async function createPackage(payload: PackagePayload) {
    await packagesService.create(payload);
    setSearchInput("");
    setCode("");
    setStatus(null);
    setPage(1);
    setSelectedIds([]);
    retry();
    toast.success("Đã tạo gói thành công.");
  }

  async function updatePackage(id: string, payload: PackagePayload) {
    await packagesService.update(id, payload);
    retry();
    toast.success("Đã cập nhật gói thành công.");
  }

  async function updatePackageStatus(item: PackageSummary) {
    if (statusRequestRef.current) return;
    const nextStatus: PackageStatus =
      item.status === "ACTIVE" ? "INACTIVE" : "ACTIVE";
    statusRequestRef.current = item.id;
    setChangingStatusId(item.id);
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

  function changePage(nextPage: number) {
    setPage(nextPage);
    setSelectedIds([]);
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

  return (
    <section aria-labelledby="packages-title" className="w-full pb-10 pt-2">
      <PackagesToolbar
        searchValue={searchInput}
        onSearchChange={changeSearch}
        status={status}
        onStatusChange={changeStatus}
        selectedCount={selectedIds.length}
        onCreate={openCreate}
        onDelete={openDelete}
      />

      {loading && (
        <p role="status" className="mt-6 text-sm text-[#587267]">
          Đang tải danh sách gói...
        </p>
      )}
      {error && (
        <div
          role="alert"
          className="mt-6 rounded-xl border border-[#f1cfca] bg-[#fff4f2] p-4 text-sm text-[#9c2419]"
        >
          <p>Không thể tải danh sách gói. {error}</p>
          <Button
            type="button"
            variant="outline"
            className="mt-3"
            onClick={retry}
          >
            Thử lại
          </Button>
        </div>
      )}
      {!loading && data && (
        <PackagesTable
          rows={data.items}
          pagination={data.pagination}
          selectedIds={selectedIds}
          onToggleSelection={toggleSelection}
          onPageChange={changePage}
          onEdit={(item) => void openEdit(item)}
          loadingDetailId={loadingDetailId}
          onChangeStatus={(item) => void updatePackageStatus(item)}
          changingStatusId={changingStatusId}
        />
      )}

      <PackageFormDialog
        dialogRef={dialogRef}
        isOpen={formOpen}
        editingPackage={editingPackage}
        onCreate={createPackage}
        onUpdate={updatePackage}
        onClose={() => {
          setFormOpen(false);
          setEditingPackage(null);
        }}
      />
      <DeletePackagesDialog
        dialogRef={deleteDialogRef}
        selectedPackages={selectedPackages}
        deleting={isDeleting}
        error={deleteError}
        onConfirm={() => void deleteSelected()}
        onClose={() => setDeleteError(null)}
      />
    </section>
  );
}
