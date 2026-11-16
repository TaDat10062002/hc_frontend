import { useRef, useState } from "react";
import { toast } from "sonner";
import { PackagesToolbar } from "@/features/packages/components/packages-toolbar";
import { PackagesTable } from "@/features/packages/components/packages-table";
import { PackageFormDialog } from "@/features/packages/components/package-form-dialog";
import { DeletePackagesDialog } from "@/features/packages/components/delete-packages-dialog";
import { samplePackages } from "@/features/packages/packages-mock";
import type {
  CreatePackageFields,
  PackageRow,
  PackageSort,
  PackageSortField,
  PackageStatusFilter,
} from "@/features/packages/types";

export function PackagesPage() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const deleteDialogRef = useRef<HTMLDialogElement>(null);
  const [status, setStatus] = useState<PackageStatusFilter>(null);
  const [sort, setSort] = useState<PackageSort>(null);
  const [packages, setPackages] = useState<PackageRow[]>(samplePackages);
  const [selectedCodes, setSelectedCodes] = useState<string[]>([]);
  const [editingPackage, setEditingPackage] = useState<PackageRow | null>(null);

  function openCreate() {
    setEditingPackage(null);
    dialogRef.current?.showModal();
  }

  function openEdit(item: PackageRow) {
    setEditingPackage(item);
    dialogRef.current?.showModal();
  }

  function toggleSelection(codes: string[], checked: boolean) {
    setSelectedCodes((current) => {
      const next = new Set(current);
      for (const code of codes) {
        if (checked) next.add(code);
        else next.delete(code);
      }
      return [...next];
    });
  }

  function deleteSelected() {
    if (!selectedCodes.length) return;
    setPackages((current) => current.filter((item) => !selectedCodes.includes(item.code)));
    setSelectedCodes([]);
    toast.info("Đã xóa gói khỏi dữ liệu mẫu. Chưa gọi API.");
  }

  function saveEdit(originalCode: string, values: CreatePackageFields) {
    setPackages((current) => current.map((item) => item.code === originalCode
      ? { ...item, code: values.code, name: values.name, description: values.description, maxUser: values.maxUser, permissionCodes: values.permissionCodes }
      : item));
    setSelectedCodes([]);
  }

  function toggleSort(field: PackageSortField) {
    setSort((current) => ({
      field,
      direction:
        current?.field === field && current.direction === "asc"
          ? "desc"
          : "asc",
    }));
  }

  return (
    <section aria-labelledby="packages-title" className="w-full pb-10 pt-2">
      <PackagesToolbar
        status={status}
        onStatusChange={setStatus}
        selectedCount={selectedCodes.length}
        onDeleteSelected={() => deleteDialogRef.current?.showModal()}
        onCreate={openCreate}
      />
      <PackagesTable
        rows={packages}
        status={status}
        sort={sort}
        selectedCodes={selectedCodes}
        onToggleSelection={toggleSelection}
        onEdit={openEdit}
        onSort={toggleSort}
      />
      <PackageFormDialog
        dialogRef={dialogRef}
        editingPackage={editingPackage}
        onSaveEdit={saveEdit}
        onClose={() => setEditingPackage(null)}
      />
      <DeletePackagesDialog
        dialogRef={deleteDialogRef}
        selectedPackages={packages.filter((item) => selectedCodes.includes(item.code))}
        onConfirm={deleteSelected}
      />
    </section>
  );
}
