import { LoaderCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { UserDialog } from "@/features/users/components/user-dialog";
import type { UserStatusFilterValue } from "@/features/users/types";
import { selectClassName, statusFilterLabels, userStatusLabel } from "@/features/users/user-utils";
import { useRoleUsers } from "../hooks/use-role-users";
import type { RoleUsersDialogProps } from "../types";

export function RoleUsersDialog({ tenantId, role, onClose }: RoleUsersDialogProps) {
  const state = useRoleUsers(tenantId, role.id);
  const busy = state.busy !== null;
  const selectable = state.users.map((user) => user.id);
  const full = state.selectedIds.length >= state.maxSelected;
  const allSelected = selectable.length > 0 && selectable.every((id) => state.selectedIds.includes(id));

  return (
    <UserDialog title={`User của role ${role.name} (${role.code})`} busy={busy} onClose={onClose}>
      <div className="flex flex-wrap gap-3">
        <Input aria-label="Tìm tên hoặc email" placeholder="Tìm tên hoặc email..." className="min-w-48 flex-1" disabled={busy} value={state.search} onChange={(event) => state.changeSearch(event.target.value)} />
        <select aria-label="Trạng thái user" className={`${selectClassName} sm:w-48`} disabled={busy} value={state.status} onChange={(event) => state.changeStatus(event.target.value as UserStatusFilterValue | "")}>
          <option value="">Chưa xóa</option>
          {Object.entries(statusFilterLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </select>
      </div>
      {state.error && (
        <div role="alert" className="mt-4 text-sm text-[#9c2419]">
          <p>Không thể tải danh sách user. {state.error}</p>
          <Button type="button" variant="outline" size="sm" className="mt-2" onClick={state.retry}>Thử lại</Button>
        </div>
      )}
      <div className="mt-4 h-80 overflow-auto">
        <Table className="min-w-[540px]" aria-busy={state.loading}>
          <TableHeader>
            <TableRow>
              <TableHead scope="col" className="w-10">
                <input type="checkbox" className="!size-4 accent-[#217a58]" aria-label="Chọn tất cả user đang hiển thị" disabled={busy || !selectable.length} checked={allSelected} onChange={(event) => state.toggle(selectable, event.target.checked)} />
              </TableHead>
              <TableHead scope="col">Tên</TableHead>
              <TableHead scope="col">Email</TableHead>
              <TableHead scope="col">Trạng thái</TableHead>
              <TableHead scope="col">Role hiện tại</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {state.users.map((user) => {
              const checked = state.selectedIds.includes(user.id);
              return (
                <TableRow key={user.id}>
                  <TableCell>
                    <input type="checkbox" className="!size-4 accent-[#217a58]" aria-label={`Chọn user ${user.name}`} checked={checked} disabled={busy || (full && !checked)} onChange={(event) => state.toggle([user.id], event.target.checked)} />
                  </TableCell>
                  <TableCell>{user.name}</TableCell>
                  <TableCell>{user.email}</TableCell>
                  <TableCell>{userStatusLabel(user)}</TableCell>
                  <TableCell>{user.role ?? "—"}</TableCell>
                </TableRow>
              );
            })}
            {!state.users.length && !state.error && (
              <TableRow>
                <TableCell colSpan={5} className="py-6 text-center text-[#587267]">{state.loading ? <span role="status" className="inline-flex items-center gap-2"><LoaderCircle size={20} aria-hidden="true" className="motion-safe:animate-spin" />Đang tải user...</span> : "Không có user nào."}</TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
      <div className="mt-3 min-h-8">
      {state.pagination && state.pagination.totalPages > 1 && (
        <div className="flex items-center justify-end gap-2 text-sm">
          <Button type="button" variant="outline" size="sm" disabled={busy || !state.pagination.hasPrevious} onClick={() => state.changePage(state.pagination!.page - 1)}>Trước</Button>
          <span>Trang {state.pagination.page}/{state.pagination.totalPages}</span>
          <Button type="button" variant="outline" size="sm" disabled={busy || !state.pagination.hasNext} onClick={() => state.changePage(state.pagination!.page + 1)}>Sau</Button>
        </div>
      )}
      </div>
      <div className="mt-4 flex flex-wrap items-center justify-end gap-2 border-t border-[#e9f0eb] pt-4">
        <p className="mr-auto text-sm text-[#587267]">Đã chọn {state.selectedIds.length}/{state.maxSelected} user</p>
        <Button type="button" variant="outline" disabled={busy || !state.selectedIds.length} onClick={state.unassign}>{state.busy === "unassign" ? "Đang gỡ..." : "Gỡ role"}</Button>
        <Button type="button" className="bg-[#217a58] text-white hover:bg-[#19694b]" disabled={busy || !state.selectedIds.length} onClick={state.assign}>{state.busy === "assign" ? "Đang gán..." : "Gán role"}</Button>
      </div>
    </UserDialog>
  );
}
