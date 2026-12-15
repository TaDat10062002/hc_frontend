import type { MouseEvent } from "react";
import { Eye, KeyRound, LoaderCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import { ItemsPerPageSelect } from "@/components/items-per-page-select";
import { isLockedUser, userStatusLabel } from "../user-utils";
import type { UsersTableProps } from "../types";

const headingClassName =
  "whitespace-nowrap text-xs font-bold uppercase tracking-[0.08em] text-[#344c40]";
const actionClassName =
  "size-9 shrink-0 rounded-lg border-[#dce9df] p-0 text-[#217a58] hover:bg-[#f0f7f2] disabled:opacity-100";
function formatDate(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "—"
    : new Intl.DateTimeFormat("vi-VN", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        timeZone: "Asia/Ho_Chi_Minh",
      }).format(date);
}

export function UsersTable({
  items,
  pagination,
  itemsPerPage,
  onItemsPerPageChange,
  loading,
  refreshing,
  disabled,
  selectedIds,
  onToggleSelection,
  onPage,
  onDetail,
  onAction,
  onPassword,
}: UsersTableProps) {
  const visibleIds = items.map((user) => user.id);
  const selectedCount = visibleIds.filter((id) =>
    selectedIds.includes(id),
  ).length;
  const pageStart = pagination
    ? Math.min(
        Math.max(1, pagination.page - 2),
        Math.max(1, pagination.totalPages - 4),
      )
    : 1;
  const pageNumbers = Array.from(
    { length: Math.min(5, pagination?.totalPages ?? 0) },
    (_, index) => pageStart + index,
  );
  function changePage(event: MouseEvent<HTMLAnchorElement>, nextPage: number) {
    event.preventDefault();
    if (
      disabled ||
      !pagination ||
      nextPage < 1 ||
      nextPage > pagination.totalPages ||
      nextPage === pagination.page
    )
      return;
    onPage(nextPage);
  }

  return (
    <div className="mt-6 overflow-hidden rounded-2xl bg-white shadow-[0_12px_32px_rgba(23,60,50,0.055)]">
      <div className="overflow-x-auto">
        <Table className="min-w-[1040px]" aria-busy={loading || refreshing}>
          <TableCaption>Danh sách user</TableCaption>
          <TableHeader className="bg-[#f5f9f6]">
            <TableRow className="hover:bg-[#f5f9f6]">
              <TableHead scope="col" className="w-12 px-4">
                <input
                  type="checkbox"
                  aria-label="Chọn tất cả user trên trang"
                  disabled={disabled || !visibleIds.length}
                  checked={
                    visibleIds.length > 0 && selectedCount === visibleIds.length
                  }
                  ref={(node) => {
                    if (node)
                      node.indeterminate =
                        selectedCount > 0 && selectedCount < visibleIds.length;
                  }}
                  onChange={(event) =>
                    onToggleSelection(visibleIds, event.target.checked)
                  }
                  className="size-4 cursor-pointer accent-[#217a58] disabled:opacity-40"
                />
              </TableHead>
              <TableHead scope="col" className={headingClassName}>
                Tên user
              </TableHead>
              <TableHead scope="col" className={headingClassName}>
                Vai trò
              </TableHead>
              <TableHead scope="col" className={headingClassName}>
                Trạng thái
              </TableHead>
              <TableHead scope="col" className={headingClassName}>
                Ngày tạo
              </TableHead>
              <TableHead scope="col" className={headingClassName}>
                Ngày cập nhật
              </TableHead>
              <TableHead
                scope="col"
                className={`${headingClassName} text-center`}
              >
                Hành động
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading && (
              <TableRow>
                <TableCell colSpan={7} className="h-80 text-center">
                  <span
                    role="status"
                    className="inline-flex items-center gap-2 text-[#587267]"
                  >
                    <LoaderCircle
                      size={20}
                      aria-hidden="true"
                      className="motion-safe:animate-spin"
                    />
                    Đang tải danh sách user...
                  </span>
                </TableCell>
              </TableRow>
            )}
            {!loading &&
              items.map((user) => (
                <TableRow key={user.id} className="h-16">
                  <TableCell className="w-12 px-4">
                    <input
                      type="checkbox"
                      aria-label={`Chọn user ${user.name}`}
                      disabled={
                        disabled ||
                        (selectedIds.length >= 100 &&
                          !selectedIds.includes(user.id))
                      }
                      checked={selectedIds.includes(user.id)}
                      onChange={(event) =>
                        onToggleSelection([user.id], event.target.checked)
                      }
                      className="size-4 cursor-pointer accent-[#217a58] disabled:cursor-not-allowed disabled:opacity-100"
                    />
                  </TableCell>
                  <TableCell className="font-medium text-[#173c32]">
                    <button
                      type="button"
                      disabled={disabled}
                      onClick={() => onDetail(user)}
                      aria-label="Xem chi tiết"
                      title={`Xem chi tiết user ${user.name}`}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#eaf5ee] px-2.5 py-1 font-mono text-xs font-bold tracking-wide text-[#176746] underline underline-offset-2 hover:bg-[#d9eee0] focus-visible:outline-2 focus-visible:outline-[#217a58] disabled:cursor-wait disabled:opacity-100"
                    >
                      {user.name}
                      <Eye size={12} aria-hidden="true" className="shrink-0" />
                    </button>
                    <p className="mt-1 whitespace-nowrap text-xs text-[#587267]">
                      {user.email}
                    </p>
                  </TableCell>
                  <TableCell className="whitespace-nowrap font-medium text-[#173c32]">
                    {user.role ?? "Chưa có role"}
                  </TableCell>
                  <TableCell>
                    <span
                      className={`inline-flex whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold ${isLockedUser(user) ? "bg-[#fff7e6] text-[#92520a]" : user.status === "ACTIVE" ? "bg-[#eaf5ee] text-[#176746]" : user.status === "DELETED" ? "bg-[#fff4f2] text-[#b42318]" : "bg-[#f1f2f1] text-[#52635a]"}`}
                    >
                      {user.status === "ACTIVE" && !isLockedUser(user)
                        ? "Đang hoạt động"
                        : userStatusLabel(user)}
                    </span>
                  </TableCell>
                  <TableCell
                    className="whitespace-nowrap text-[#587267] tabular-nums"
                    title={user.createdAt}
                  >
                    {formatDate(user.createdAt)}
                  </TableCell>
                  <TableCell
                    className="whitespace-nowrap text-[#587267] tabular-nums"
                    title={user.updatedAt}
                  >
                    {formatDate(user.updatedAt)}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center justify-center gap-2">
                      {user.status !== "DELETED" && (
                        <>
                          <Switch
                            checked={user.status === "ACTIVE"}
                            disabled={disabled || user.tenantStatus === "EXCEEDED"}
                            onCheckedChange={() =>
                              onAction({ user, action: "status" })
                            }
                            aria-label={
                              user.status === "ACTIVE"
                                ? "Ngừng hoạt động"
                                : "Kích hoạt"
                            }
                            title={user.tenantStatus === "EXCEEDED" ? "Tenant đang vượt giới hạn user" : undefined}
                            className={user.tenantStatus === "EXCEEDED" ? undefined : "disabled:opacity-100"}
                          />
                          <Button
                            type="button"
                            title="Đặt lại mật khẩu"
                            aria-label="Đặt lại mật khẩu"
                            variant="outline"
                            size="sm"
                            className={actionClassName}
                            disabled={disabled}
                            onClick={() => onPassword(user)}
                          >
                            <KeyRound size={16} aria-hidden="true" />
                          </Button>
                        </>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            {!loading && !items.length && (
              <TableRow>
                <TableCell
                  colSpan={7}
                  className="py-10 text-center text-[#587267]"
                >
                  Không có user nào để hiển thị.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-4">
        <div className="flex flex-wrap items-center gap-4">
          <ItemsPerPageSelect value={itemsPerPage} disabled={disabled} onChange={onItemsPerPageChange} />
          <p className="min-h-5 text-sm text-[#587267]">
            {pagination && !loading
              ? `Hiển thị ${items.length}/${pagination.total} user`
              : null}
          </p>
        </div>
        {pagination && !loading && (
          <Pagination className="ml-auto mr-0 w-auto justify-end">
            <PaginationContent>
              <PaginationItem>
                <PaginationPrevious
                  href="#"
                  aria-disabled={disabled || !pagination.hasPrevious}
                  tabIndex={disabled || !pagination.hasPrevious ? -1 : 0}
                  className={
                    disabled || !pagination.hasPrevious
                      ? "pointer-events-none opacity-40"
                      : undefined
                  }
                  onClick={(event) => changePage(event, pagination.page - 1)}
                />
              </PaginationItem>
              {pageNumbers.map((number) => (
                <PaginationItem key={number}>
                  <PaginationLink
                    href="#"
                    isActive={number === pagination.page}
                    aria-disabled={disabled}
                    tabIndex={disabled ? -1 : 0}
                    className={`border-[#dce9df] text-[#217a58] ${disabled ? "pointer-events-none opacity-40" : ""}`}
                    onClick={(event) => changePage(event, number)}
                  >
                    {number}
                  </PaginationLink>
                </PaginationItem>
              ))}
              <PaginationItem>
                <PaginationNext
                  href="#"
                  aria-disabled={disabled || !pagination.hasNext}
                  tabIndex={disabled || !pagination.hasNext ? -1 : 0}
                  className={
                    disabled || !pagination.hasNext
                      ? "pointer-events-none opacity-40"
                      : undefined
                  }
                  onClick={(event) => changePage(event, pagination.page + 1)}
                />
              </PaginationItem>
            </PaginationContent>
          </Pagination>
        )}
      </div>
    </div>
  );
}
