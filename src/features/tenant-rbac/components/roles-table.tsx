import type { MouseEvent } from "react";
import { Eye, LoaderCircle, Trash2, UsersRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Pagination, PaginationContent, PaginationItem, PaginationLink, PaginationNext, PaginationPrevious } from "@/components/ui/pagination";
import { ItemsPerPageSelect } from "@/components/items-per-page-select";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import type { RolesTableProps } from "../types";

const headingClassName = "whitespace-nowrap text-xs font-bold uppercase tracking-[0.08em] text-[#344c40]";
const formatDate = (value: string) => new Date(value).toLocaleDateString("vi-VN", { day: "2-digit", month: "2-digit", year: "numeric" });

export function RolesTable({ hasTenant, rows, pagination, loading, hasError, selectedIds, loadingDetailId, onToggleSelection, onPageChange, itemsPerPage, onItemsPerPageChange, onEdit, onManageUsers, onDelete }: RolesTableProps) {
  const ids = rows.map((role) => role.id);
  const selectedCount = ids.filter((id) => selectedIds.includes(id)).length;
  const pageStart = pagination ? Math.min(Math.max(1, pagination.page - 2), Math.max(1, pagination.totalPages - 4)) : 1;
  const pageNumbers = Array.from({ length: Math.min(5, pagination?.totalPages ?? 0) }, (_, index) => pageStart + index);

  function changePage(event: MouseEvent<HTMLAnchorElement>, next: number) {
    event.preventDefault();
    if (pagination && next >= 1 && next <= pagination.totalPages && next !== pagination.page) onPageChange(next);
  }

  return (
    <div className="mt-6 overflow-hidden rounded-2xl bg-white shadow-[0_12px_32px_rgba(23,60,50,0.055)]">
      <div className="overflow-x-auto">
        <Table className="min-w-[900px]" aria-busy={loading}>
          <TableCaption>Danh sách role</TableCaption>
          <TableHeader className="bg-[#f5f9f6]">
            <TableRow className="hover:bg-[#f5f9f6]">
              <TableHead scope="col" className="w-12 px-4">
                <input type="checkbox" aria-label="Chọn tất cả role đang hiển thị" disabled={!ids.length} checked={ids.length > 0 && selectedCount === ids.length} ref={(node) => { if (node) node.indeterminate = selectedCount > 0 && selectedCount < ids.length; }} onChange={(event) => onToggleSelection(ids, event.target.checked)} className="size-4 cursor-pointer accent-[#217a58]" />
              </TableHead>
              {["Code", "Tên role", "Mô tả", "Ngày tạo", "Cập nhật"].map((label) => <TableHead key={label} scope="col" className={headingClassName}>{label}</TableHead>)}
              <TableHead scope="col" className={`${headingClassName} text-center`}>Hành động</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading && (
              <TableRow>
                <TableCell colSpan={7} className="h-80 text-center">
                  <span role="status" className="inline-flex items-center gap-2 text-[#587267]"><LoaderCircle size={20} aria-hidden="true" className="motion-safe:animate-spin" />Đang tải danh sách role...</span>
                </TableCell>
              </TableRow>
            )}
            {!loading && rows.map((role) => (
              <TableRow key={role.id} className="h-16">
                <TableCell className="w-12 px-4">
                  <input type="checkbox" aria-label={`Chọn role ${role.name}`} checked={selectedIds.includes(role.id)} onChange={(event) => onToggleSelection([role.id], event.target.checked)} className="size-4 cursor-pointer accent-[#217a58]" />
                </TableCell>
                <TableCell>
                  <button type="button" disabled={loadingDetailId !== null} onClick={() => onEdit(role)} aria-label={`Xem chi tiết role ${role.name}`} className="inline-flex items-center gap-1.5 rounded-lg bg-[#eaf5ee] px-2.5 py-1 font-mono text-xs font-bold text-[#176746] underline underline-offset-2 hover:bg-[#d9eee0] focus-visible:outline-2 focus-visible:outline-[#217a58] disabled:cursor-wait disabled:opacity-50">
                    {loadingDetailId === role.id ? "Đang tải..." : role.code}
                    <Eye size={12} aria-hidden="true" />
                  </button>
                </TableCell>
                <TableCell className="font-medium text-[#173c32]">{role.name}</TableCell>
                <TableCell className="max-w-64 truncate text-[#587267]" title={role.description ?? undefined}>{role.description || "—"}</TableCell>
                <TableCell className="whitespace-nowrap text-[#587267] tabular-nums">{formatDate(role.createdAt)}</TableCell>
                <TableCell className="whitespace-nowrap text-[#587267] tabular-nums">{formatDate(role.updatedAt)}</TableCell>
                <TableCell>
                  <div className="flex items-center justify-center gap-2">
                    <Button type="button" variant="outline" size="sm" className="rounded-lg border-[#dce9df] text-[#217a58]" aria-label={`Quản lý user của role ${role.name}`} onClick={() => onManageUsers(role)}><UsersRound size={15} aria-hidden="true" /> User</Button>
                    <Button type="button" variant="outline" size="sm" className="rounded-lg border-[#f1cfca] text-[#b42318]" aria-label={`Xóa role ${role.name}`} onClick={() => onDelete(role)}><Trash2 size={15} aria-hidden="true" /></Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
            {!loading && rows.length === 0 && (
              <TableRow>
                <TableCell colSpan={7} className="py-10 text-center text-[#587267]">
                  {!hasTenant ? "Hãy chọn tenant để xem danh sách role." : hasError ? "Không thể tải danh sách role." : "Không có role nào để hiển thị."}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-4">
        <div className="flex flex-wrap items-center gap-4">
          <ItemsPerPageSelect value={itemsPerPage} disabled={!hasTenant} onChange={onItemsPerPageChange} />
          <p className="min-h-5 text-sm text-[#587267]">{pagination && !loading ? `Hiển thị ${rows.length}/${pagination.total} role` : null}</p>
        </div>
        {pagination && !loading && (
          <Pagination className="ml-auto mr-0 w-auto justify-end">
            <PaginationContent>
              <PaginationItem>
                <PaginationPrevious href="#" aria-disabled={!pagination.hasPrevious} tabIndex={pagination.hasPrevious ? 0 : -1} className={pagination.hasPrevious ? undefined : "pointer-events-none opacity-40"} onClick={(event) => changePage(event, pagination.page - 1)} />
              </PaginationItem>
              {pageNumbers.map((number) => (
                <PaginationItem key={number}>
                  <PaginationLink href="#" isActive={number === pagination.page} className="border-[#dce9df] text-[#217a58]" onClick={(event) => changePage(event, number)}>{number}</PaginationLink>
                </PaginationItem>
              ))}
              <PaginationItem>
                <PaginationNext href="#" aria-disabled={!pagination.hasNext} tabIndex={pagination.hasNext ? 0 : -1} className={pagination.hasNext ? undefined : "pointer-events-none opacity-40"} onClick={(event) => changePage(event, pagination.page + 1)} />
              </PaginationItem>
            </PaginationContent>
          </Pagination>
        )}
      </div>
    </div>
  );
}
