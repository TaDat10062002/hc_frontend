import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { PackageFormDialog } from "@/features/packages/components/package-form-dialog";
import { PackagesTable } from "@/features/packages/components/packages-table";
import { PackagesToolbar } from "@/features/packages/components/packages-toolbar";
import { usePackagesList } from "@/features/packages/hooks/use-packages-list";
import type { PackageStatusFilter } from "@/features/packages/types";

export function PackagesPage() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [status, setStatus] = useState<PackageStatusFilter>(null);
  const [searchInput, setSearchInput] = useState("");
  const [code, setCode] = useState("");
  const [page, setPage] = useState(1);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const { data, loading, error, retry } = usePackagesList({
    page,
    limit: 10,
    status,
    code,
  });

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
    if (
      data &&
      data.pagination.totalPages > 0 &&
      page > data.pagination.totalPages
    ) {
      setPage(data.pagination.totalPages);
    }
  }, [data, page]);

  function openCreate() {
    setFormOpen(true);
    dialogRef.current?.showModal();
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
        />
      )}

      <PackageFormDialog
        dialogRef={dialogRef}
        isOpen={formOpen}
        editingPackage={null}
        onSaveEdit={() => {}}
        onClose={() => setFormOpen(false)}
      />
    </section>
  );
}
