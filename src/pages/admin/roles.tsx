import { DeleteRolesDialog } from "@/features/tenant-rbac/components/delete-roles-dialog";
import { RoleFormDialog } from "@/features/tenant-rbac/components/role-form-dialog";
import { RoleUsersDialog } from "@/features/tenant-rbac/components/role-users-dialog";
import { RolesListError } from "@/features/tenant-rbac/components/roles-list-error";
import { RolesTable } from "@/features/tenant-rbac/components/roles-table";
import { RolesToolbar } from "@/features/tenant-rbac/components/roles-toolbar";
import { useRolesPage } from "@/features/tenant-rbac/hooks/use-roles-page";

export function RolesPage() {
  const {
    tenantId,
    error,
    retry,
    toolbarProps,
    tableProps,
    form,
    closeForm,
    createRole,
    updateRole,
    usersRole,
    closeUsers,
    deleteDialogProps,
  } = useRolesPage();
  return (
    <section aria-labelledby="roles-title" className="w-full pb-10 pt-2">
      <RolesToolbar {...toolbarProps} />
      <RolesListError error={error} onRetry={retry} />
      <RolesTable {...tableProps} />
      {form && (
        <RoleFormDialog
          tenantId={tenantId}
          role={form.role}
          onClose={closeForm}
          onCreate={createRole}
          onUpdate={updateRole}
        />
      )}
      {usersRole && (
        <RoleUsersDialog
          tenantId={tenantId}
          role={usersRole}
          onClose={closeUsers}
        />
      )}
      <DeleteRolesDialog {...deleteDialogProps} />
    </section>
  );
}
