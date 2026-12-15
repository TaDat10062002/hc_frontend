import { useId, useState } from "react";
import { LoaderCircle, UserMinus, UserPlus } from "lucide-react";
import { ItemsPerPageSelect } from "@/components/items-per-page-select";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs } from "@/components/ui/tabs";
import { UserDialog } from "@/features/users/components/user-dialog";
import type { UserStatusFilterValue } from "@/features/users/types";
import { selectClassName, statusFilterLabels, userStatusLabel } from "@/features/users/user-utils";
import { useRoleUsers } from "../hooks/use-role-users";
import type { RoleUsersDialogProps, RoleUsersTab } from "../types";

const tabs: { value: RoleUsersTab; label: string }[] = [
  { value: "assigned", label: "Assigned user" },
  { value: "unassigned", label: "Unassigned user" },
];
const checkboxClassName = "!size-4 cursor-pointer accent-[#217a58] disabled:cursor-not-allowed";

export function RoleUsersDialog({ tenantId, role, onClose }: RoleUsersDialogProps) {
  const state = useRoleUsers(tenantId, role.id);
  const id = useId();
  const [confirming, setConfirming] = useState(false);
  const assigned = state.tab === "assigned";
  const busy = state.busy !== null;
  const selectable = state.users.map((user) => user.id);
  const selectedCount = state.selectedIds.length;
  const full = selectedCount >= state.maxSelected;
  const allSelected = selectable.length > 0 && selectable.every((userId) => state.selectedIds.includes(userId));
  const emptyMessage = state.search.trim() || (assigned && state.status)
    ? "Không tìm thấy user phù hợp."
    : assigned
      ? "Chưa có user nào được gán role này. Mở tab Unassigned user để gán."
      : "Không còn user đang hoạt động nào để gán.";

  function confirm() {
    setConfirming(false);
    if (assigned) state.unassign();
    else state.assign();
  }

  return (
    <>
    <UserDialog title={`Quản lý user của role ${role.name}`} busy={busy} onClose={onClose}>
      <Tabs id={id} label="Lọc user theo role" value={state.tab} items={tabs} disabled={busy} onValueChange={state.changeTab}>
        <p className="text-sm text-[#587267]">
          {assigned
            ? <>User <strong>đang có</strong> role này. Chọn user rồi bấm <strong>Gỡ role</strong>.</>
            : <>User đang hoạt động <strong>chưa có</strong> role này. Chọn user rồi bấm <strong>Gán role</strong>. User đang giữ role khác sẽ được chuyển sang role này.</>}
        </p>
        <div className="mt-3 flex flex-wrap gap-3">
          <Input aria-label="Tìm tên hoặc email" placeholder="Tìm tên hoặc email..." className="min-w-48 flex-1" disabled={busy} value={state.search} onChange={(event) => state.changeSearch(event.target.value)} />
          {assigned && (
            <select aria-label="Trạng thái user" className={`${selectClassName} sm:w-48`} disabled={busy} value={state.status} onChange={(event) => state.changeStatus(event.target.value as UserStatusFilterValue | "")}>
              <option value="">Mọi trạng thái</option>
              {Object.entries(statusFilterLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
          )}
        </div>
        {state.error && (
          <div role="alert" className="mt-3 text-sm text-[#9c2419]">
            <p>Không thể tải danh sách user. {state.error}</p>
            <Button type="button" variant="outline" size="sm" className="mt-2" onClick={state.retry}>Thử lại</Button>
          </div>
        )}
        <div className="mt-3 h-80 overflow-auto rounded-xl border border-[#e9f0eb]">
          <Table aria-busy={state.loading}>
            <TableHeader className="bg-[#f5f9f6]">
              <TableRow className="hover:bg-[#f5f9f6]">
                <TableHead scope="col" className="w-10 px-3">
                  <input type="checkbox" className={checkboxClassName} aria-label="Chọn tất cả user đang hiển thị" disabled={busy || !selectable.length} checked={allSelected} onChange={(event) => state.toggle(selectable, event.target.checked)} />
                </TableHead>
                <TableHead scope="col">User</TableHead>
                <TableHead scope="col">{assigned ? "Trạng thái" : "Role hiện tại"}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {state.users.map((user) => {
                const checked = state.selectedIds.includes(user.id);
                const checkboxId = `${id}-user-${user.id}`;
                return (
                  <TableRow key={user.id} className={checked ? "bg-[#eaf5ee] hover:bg-[#eaf5ee]" : undefined}>
                    <TableCell className="px-3">
                      <input id={checkboxId} type="checkbox" className={checkboxClassName} aria-label={`Chọn user ${user.name}`} checked={checked} disabled={busy || (full && !checked)} onChange={(event) => state.toggle([user.id], event.target.checked)} />
                    </TableCell>
                    <TableCell className="break-all">
                      <label htmlFor={checkboxId} className="block cursor-pointer">
                        <span className="block text-sm font-medium">{user.name}</span>
                        <span className="block text-xs font-normal text-[#587267]">{user.email}</span>
                      </label>
                    </TableCell>
                    <TableCell>
                      {assigned ? userStatusLabel(user) : user.role ?? <span className="text-[#587267]">Chưa có role</span>}
                    </TableCell>
                  </TableRow>
                );
              })}
              {!state.users.length && !state.error && (
                <TableRow className="hover:bg-transparent">
                  <TableCell colSpan={3} className="py-10 text-center text-[#587267]">{state.loading ? <span role="status" className="inline-flex items-center gap-2"><LoaderCircle size={20} aria-hidden="true" className="motion-safe:animate-spin" />Đang tải user...</span> : emptyMessage}</TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
        <div className="mt-3 flex min-h-8 flex-wrap items-center justify-between gap-2 text-sm text-[#587267]">
          <div className="flex flex-wrap items-center gap-4">
            <ItemsPerPageSelect value={state.itemsPerPage} disabled={busy} onChange={state.changeItemsPerPage} />
            <span>{state.pagination ? `Tổng ${state.pagination.total} user` : null}</span>
          </div>
          {state.pagination && state.pagination.totalPages > 1 && (
            <div className="flex items-center gap-2">
              <Button type="button" variant="outline" size="sm" disabled={busy || !state.pagination.hasPrevious} onClick={() => state.changePage(state.pagination!.page - 1)}>Trước</Button>
              <span>Trang {state.pagination.page}/{state.pagination.totalPages}</span>
              <Button type="button" variant="outline" size="sm" disabled={busy || !state.pagination.hasNext} onClick={() => state.changePage(state.pagination!.page + 1)}>Sau</Button>
            </div>
          )}
        </div>
      </Tabs>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#e9f0eb] pt-4">
        <p aria-live="polite" className="text-sm text-[#587267]">{selectedCount ? `Đã chọn ${selectedCount}/${state.maxSelected} user` : "Chưa chọn user nào"}</p>
        {assigned ? (
          <Button type="button" variant="outline" className="border-[#f1cfca] text-[#b42318]" disabled={busy || !selectedCount} onClick={() => setConfirming(true)}>
            <UserMinus size={16} aria-hidden="true" />
            {state.busy === "unassign" ? "Đang gỡ..." : `Gỡ role${selectedCount ? ` (${selectedCount})` : ""}`}
          </Button>
        ) : (
          <Button type="button" className="bg-[#217a58] text-white hover:bg-[#19694b]" disabled={busy || !selectedCount} onClick={() => setConfirming(true)}>
            <UserPlus size={16} aria-hidden="true" />
            {state.busy === "assign" ? "Đang gán..." : `Gán role${selectedCount ? ` (${selectedCount})` : ""}`}
          </Button>
        )}
      </div>
    </UserDialog>
    {confirming && (
      <UserDialog title={assigned ? "Xác nhận gỡ role" : "Xác nhận gán role"} onClose={() => setConfirming(false)}>
        <p className="text-sm">Role và quyền của {selectedCount} user đã chọn sẽ bị thay đổi. Bạn có muốn tiếp tục?</p>
        <div className="mt-5 flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={() => setConfirming(false)}>Hủy</Button>
          <Button type="button" className="bg-[#217a58] text-white hover:bg-[#19694b]" onClick={confirm}>Xác nhận</Button>
        </div>
      </UserDialog>
    )}
    </>
  );
}
