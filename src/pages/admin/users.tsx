import { Button } from "@/components/ui/button";
import { Plus, Trash2, RotateCcw } from "lucide-react";
import { BulkUsersActionDialog } from "@/features/users/components/bulk-users-action-dialog";
import { useUsersPage } from "@/features/users/hooks/use-users-page";
import { UsersToolbar } from "@/features/users/components/users-toolbar";
import { UsersTable } from "@/features/users/components/users-table";
import { UsersListError } from "@/features/users/components/users-list-error";
import { UserFormDialog } from "@/features/users/components/user-form-dialog";
import { UserActionDialog } from "@/features/users/components/user-action-dialog";
import { UserPasswordDialog } from "@/features/users/components/user-password-dialog";

export function UsersPage() {
  const page = useUsersPage();
  return (
    <section aria-labelledby="users-title" className="w-full pb-10 pt-2">
      <UsersToolbar
        filters={page.filters}
        errors={page.errors}
        onChange={page.changeFilter}
        onReset={page.resetFilters}
        onTenantsLoaded={page.rememberTenants}
      >
        {page.deleteCount > 0 && (
          <Button
            type="button"
            variant="outline"
            disabled={page.disabled}
            onClick={page.openBulkDelete}
            className="mr-3 h-11 rounded-xl border-[#f1cfca] text-[#b42318] hover:bg-[#fff4f2]"
          >
            <Trash2 size={16} aria-hidden="true" />
            Xóa đã chọn ({page.deleteCount})
          </Button>
        )}
        {page.restoreCount > 0 && (
          <Button
            type="button"
            variant="outline"
            disabled={page.disabled}
            onClick={page.openBulkRestore}
            className="mr-3 h-11 rounded-xl border-[#dce9df] text-[#217a58] hover:bg-[#f0f7f2]"
          >
            <RotateCcw size={16} aria-hidden="true" />
            Khôi phục đã chọn ({page.restoreCount})
          </Button>
        )}
        <Button
          onClick={page.openCreate}
          className="h-11 shrink-0 rounded-xl bg-[#217a58] px-4 text-white shadow-sm hover:bg-[#19694b]"
        >
          <Plus size={17} aria-hidden="true" /> Tạo user
        </Button>
      </UsersToolbar>
      {!page.valid && (
        <p role="alert" className="text-sm text-red-700">
          Vui lòng sửa bộ lọc để tải danh sách.
        </p>
      )}
      {page.detailError && (
        <p
          role="alert"
          className="rounded-lg bg-red-50 p-3 text-sm text-red-800"
        >
          {page.detailError}
        </p>
      )}
      {page.list.error && (
        <UsersListError error={page.list.error} onRetry={page.list.retry} />
      )}
      {page.valid && !page.list.error && (
        <UsersTable
          loading={page.list.loading}
          refreshing={page.list.refreshing}
          items={page.list.displayData?.items ?? []}
          pagination={page.list.displayData?.pagination}
          tenantLabels={page.tenantLabels}
          disabled={page.disabled}
          selectedIds={page.selectedIds}
          onToggleSelection={page.toggleSelection}
          onPage={page.changePage}
          onDetail={(user) => void page.openDetail(user)}
          onAction={page.openAction}
          onPassword={page.openPassword}
        />
      )}
      {page.form && (
        <UserFormDialog
          user={page.form.user}
          onClose={page.closeForm}
          onSave={page.saveUser}
          onRestore={page.restoreFromDetail}
          onTenantsLoaded={page.rememberTenants}
        />
      )}
      {page.action && (
        <UserActionDialog
          target={page.action}
          onClose={page.closeAction}
          onConfirm={page.confirmAction}
        />
      )}
      {page.passwordUser && (
        <UserPasswordDialog
          user={page.passwordUser}
          onClose={page.closePassword}
          onSave={page.savePassword}
        />
      )}
      {page.bulkTargets && (
        <BulkUsersActionDialog
          action={page.bulkAction}
          users={page.bulkTargets}
          onClose={page.closeBulkDelete}
          onConfirm={page.confirmBulkAction}
        />
      )}
    </section>
  );
}
