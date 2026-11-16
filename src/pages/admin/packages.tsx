import { DeletePackagesDialog } from "@/features/packages/components/delete-packages-dialog";
import { PackageFormDialog } from "@/features/packages/components/package-form-dialog";
import { PackagesListError } from "@/features/packages/components/packages-list-error";
import { PackagesTable } from "@/features/packages/components/packages-table";
import { PackagesToolbar } from "@/features/packages/components/packages-toolbar";
import { usePackagesPage } from "@/features/packages/hooks/use-packages-page";

export function PackagesPage() {
  const {
    error,
    retry,
    toolbarProps,
    tableProps,
    formDialogProps,
    deleteDialogProps,
  } = usePackagesPage();

  return (
    <section aria-labelledby="packages-title" className="w-full pb-10 pt-2">
      <PackagesToolbar {...toolbarProps} />
      <PackagesListError error={error} onRetry={retry} />
      <PackagesTable {...tableProps} />
      <PackageFormDialog {...formDialogProps} />
      <DeletePackagesDialog {...deleteDialogProps} />
    </section>
  );
}
