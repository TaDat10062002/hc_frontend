import { DeleteTenantsDialog } from "@/features/tenants/components/delete-tenants-dialog";
import { TenantFormDialog } from "@/features/tenants/components/tenant-form-dialog";
import { TenantsListError } from "@/features/tenants/components/tenants-list-error";
import { TenantsTable } from "@/features/tenants/components/tenants-table";
import { TenantsToolbar } from "@/features/tenants/components/tenants-toolbar";
import { useTenantsPage } from "@/features/tenants/hooks/use-tenants-page";

export function TenantsPage() {
  const {
    error,
    retry,
    toolbarProps,
    tableProps,
    formDialogProps,
    deleteDialogProps,
  } = useTenantsPage();
  return (
    <section aria-labelledby="tenants-title" className="w-full pb-10 pt-2">
      <TenantsToolbar {...toolbarProps} />
      <TenantsListError error={error} onRetry={retry} />
      <TenantsTable {...tableProps} />
      <TenantFormDialog {...formDialogProps} />
      <DeleteTenantsDialog {...deleteDialogProps} />
    </section>
  );
}
