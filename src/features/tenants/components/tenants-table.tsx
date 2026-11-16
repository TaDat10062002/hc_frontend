import type { MouseEvent } from "react";
import { Pencil, RotateCcw, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Pagination, PaginationContent, PaginationItem, PaginationLink, PaginationNext, PaginationPrevious } from "@/components/ui/pagination";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import type { Tenant, TenantPagination } from "../types";

interface Props {
  rows: Tenant[];
  pagination: TenantPagination | null;
  loading: boolean;
  error: string | null;
  busyId: string | null;
  onPageChange: (page: number) => void;
  onEdit: (tenant: Tenant) => void;
  onStatusChange: (tenant: Tenant) => void;
  onDelete: (tenant: Tenant) => void;
  onRestore: (tenant: Tenant) => void;
}

const statusLabels = { ACTIVE: "Đang hoạt động", INACTIVE: "Ngừng hoạt động", DELETED: "Đã xóa" };

export function TenantsTable({ rows, pagination, loading, error, busyId, onPageChange, onEdit, onStatusChange, onDelete, onRestore }: Props) {
  const pageStart = pagination ? Math.min(Math.max(1, pagination.page - 2), Math.max(1, pagination.totalPages - 4)) : 1;
  const pageNumbers = Array.from({ length: Math.min(5, pagination?.totalPages ?? 0) }, (_, index) => pageStart + index);

  function changePage(event: MouseEvent<HTMLAnchorElement>, nextPage: number) {
    event.preventDefault();
    if (!pagination || nextPage < 1 || nextPage > pagination.totalPages || nextPage === pagination.page) return;
    onPageChange(nextPage);
  }

  return (
    <div className="mt-6 overflow-hidden rounded-2xl bg-white shadow-[0_12px_32px_rgba(23,60,50,0.055)]">
      <div className="overflow-x-auto">
        <Table className="min-w-[760px]" aria-busy={loading}>
          <TableCaption>Danh sách tenant</TableCaption>
          <TableHeader className="bg-[#f5f9f6]">
            <TableRow>
              <TableHead scope="col">Tên tenant</TableHead>
              <TableHead scope="col">Slug</TableHead>
              <TableHead scope="col">Trạng thái</TableHead>
              <TableHead scope="col">Ngày tạo</TableHead>
              <TableHead scope="col" className="text-right">Hành động</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow><TableCell colSpan={5} className="h-48 text-center" role="status">Đang tải danh sách tenant...</TableCell></TableRow>
            ) : rows.length === 0 ? (
              <TableRow><TableCell colSpan={5} className="h-32 text-center text-[#587267]">{error ? "Không thể tải danh sách tenant." : "Không có tenant nào để hiển thị."}</TableCell></TableRow>
            ) : rows.map((tenant) => (
              <TableRow key={tenant.id} className="h-16">
                <TableCell className="font-semibold text-[#173c32]">{tenant.name}</TableCell>
                <TableCell className="font-mono text-xs">{tenant.slug}</TableCell>
                <TableCell><span className={`rounded-full px-3 py-1 text-xs font-semibold ${tenant.status === "ACTIVE" ? "bg-[#eaf5ee] text-[#176746]" : "bg-[#f1f2f1] text-[#52635a]"}`}>{statusLabels[tenant.status]}</span></TableCell>
                <TableCell className="whitespace-nowrap text-[#587267]">{new Date(tenant.createdAt).toLocaleDateString("vi-VN")}</TableCell>
                <TableCell>
                  <div className="flex items-center justify-end gap-2">
                    {tenant.status === "DELETED" ? (
                      <Button type="button" variant="outline" size="sm" disabled={busyId !== null} onClick={() => onRestore(tenant)} aria-label={`Khôi phục tenant ${tenant.name}`}><RotateCcw size={15} /> Khôi phục</Button>
                    ) : (
                      <>
                        <Switch checked={tenant.status === "ACTIVE"} disabled={busyId !== null} onCheckedChange={() => onStatusChange(tenant)} aria-label={`${tenant.status === "ACTIVE" ? "Ngừng hoạt động" : "Kích hoạt"} tenant ${tenant.name}`} />
                        <Button type="button" variant="outline" size="sm" disabled={busyId !== null} onClick={() => onEdit(tenant)} aria-label={`Sửa tenant ${tenant.name}`}><Pencil size={15} /></Button>
                        <Button type="button" variant="outline" size="sm" disabled={busyId !== null} onClick={() => onDelete(tenant)} aria-label={`Xóa tenant ${tenant.name}`} className="text-[#b42318]"><Trash2 size={15} /></Button>
                      </>
                    )}
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-4">
        <p className="text-sm text-[#587267]">{pagination && !loading && !error ? `Hiển thị ${rows.length}/${pagination.total} tenant` : null}</p>
        {pagination && !loading && !error && (
          <Pagination className="ml-auto mr-0 w-auto justify-end"><PaginationContent>
            <PaginationItem><PaginationPrevious href="#" aria-disabled={!pagination.hasPrevious} tabIndex={pagination.hasPrevious ? 0 : -1} className={!pagination.hasPrevious ? "pointer-events-none opacity-40" : undefined} onClick={(event) => changePage(event, pagination.page - 1)} /></PaginationItem>
            {pageNumbers.map((page) => <PaginationItem key={page}><PaginationLink href="#" isActive={page === pagination.page} onClick={(event) => changePage(event, page)}>{page}</PaginationLink></PaginationItem>)}
            <PaginationItem><PaginationNext href="#" aria-disabled={!pagination.hasNext} tabIndex={pagination.hasNext ? 0 : -1} className={!pagination.hasNext ? "pointer-events-none opacity-40" : undefined} onClick={(event) => changePage(event, pagination.page + 1)} /></PaginationItem>
          </PaginationContent></Pagination>
        )}
      </div>
    </div>
  );
}
