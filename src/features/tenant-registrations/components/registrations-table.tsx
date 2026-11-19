import type { MouseEvent } from "react";
import { CirclePlay, Eye, LoaderCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Pagination, PaginationContent, PaginationItem, PaginationLink,
  PaginationNext, PaginationPrevious,
} from "@/components/ui/pagination";
import {
  Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import type { RegistrationPagination, TenantRegistration } from "../types";

interface Props {
  reactivatingIds: string[];
  onReactivate: (registration: TenantRegistration) => void;
  onCancelRegistration: (registration: TenantRegistration) => void;
  changingPackageId: string | null;
  onChangePackage: (registration: TenantRegistration) => void;
  rows: TenantRegistration[];
  pagination: RegistrationPagination | null;
  loading: boolean;
  refreshing: boolean;
  hasError: boolean;
  selectedIds: string[];
  loadingDetailId: string | null;
  onToggleSelection: (ids: string[], checked: boolean) => void;
  onPageChange: (page: number) => void;
  onView: (registration: TenantRegistration) => void;
  onActivate: (registration: TenantRegistration) => void;
}

function formatDate(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleDateString("vi-VN");
}

export function RegistrationsTable({ rows, pagination, loading, refreshing, hasError, selectedIds, loadingDetailId, onToggleSelection, onPageChange, onView, onActivate, changingPackageId, onChangePackage, onCancelRegistration, reactivatingIds, onReactivate }: Props) {
  const busy = loading;
  const selectableIds = rows.filter((item) => item.status === "PENDING").map((item) => item.id);
  const selectedVisibleCount = selectableIds.filter((id) => selectedIds.includes(id)).length;
  const pageStart = pagination
    ? Math.min(Math.max(1, pagination.page - 2), Math.max(1, pagination.totalPages - 4))
    : 1;
  const pages = Array.from({ length: Math.min(5, pagination?.totalPages ?? 0) }, (_, index) => pageStart + index);

  function changePage(event: MouseEvent<HTMLAnchorElement>, next: number) {
    event.preventDefault();
    if (!pagination || busy || next < 1 || next > pagination.totalPages || next === pagination.page) return;
    onPageChange(next);
  }

  return (
    <div className="mt-6 overflow-hidden rounded-2xl bg-white shadow-[0_12px_32px_rgba(23,60,50,0.055)]">
      <div className="overflow-x-auto">
        <Table className="min-w-[850px]" aria-busy={loading || refreshing}>
          <TableCaption>Danh sách đăng ký gói tenant</TableCaption>
          <TableHeader className="bg-[#f5f9f6]">
            <TableRow className="hover:bg-[#f5f9f6]">
              <TableHead scope="col" className="w-12 px-4">
                <input
                  type="checkbox"
                  aria-label="Chọn tất cả đăng ký đang chờ trên trang này"
                  disabled={busy || selectableIds.length === 0}
                  checked={selectableIds.length > 0 && selectedVisibleCount === selectableIds.length}
                  ref={(node) => { if (node) node.indeterminate = selectedVisibleCount > 0 && selectedVisibleCount < selectableIds.length; }}
                  onChange={(event) => onToggleSelection(selectableIds, event.target.checked)}
                  className="size-4 cursor-pointer accent-[#217a58] disabled:cursor-not-allowed disabled:opacity-40"
                />
              </TableHead>
              <TableHead scope="col">Tenant</TableHead>
              <TableHead scope="col">Gói</TableHead>
              <TableHead scope="col">Trạng thái</TableHead>
              <TableHead scope="col">Ngày tạo</TableHead>
              <TableHead scope="col">Thao tác</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading && <TableRow><TableCell colSpan={6} className="h-64 text-center"><span role="status" className="inline-flex items-center gap-2 text-[#587267]"><LoaderCircle size={18} className="motion-safe:animate-spin" aria-hidden="true" />Đang tải đăng ký...</span></TableCell></TableRow>}
            {!loading && rows.map((item) => (
              <TableRow key={item.id} className="h-16">
                <TableCell className="w-12 px-4">
                  <input
                    type="checkbox"
                    aria-label={`Chọn đăng ký của ${item.tenantEmail}`}
                    disabled={busy || item.status !== "PENDING"}
                    checked={selectedIds.includes(item.id)}
                    onChange={(event) => onToggleSelection([item.id], event.target.checked)}
                    className="size-4 cursor-pointer accent-[#217a58] disabled:cursor-not-allowed disabled:opacity-40"
                  />
                </TableCell>
                <TableCell>
                  <button
                    type="button"
                    
                    onClick={() => onView(item)}
                    aria-label={`Xem chi tiết đăng ký của ${item.tenantEmail}`}
                    className="inline-flex max-w-[20rem] items-center gap-1.5 rounded-lg bg-[#eaf5ee] px-2.5 py-1 text-xs font-bold text-[#176746] underline underline-offset-2 hover:bg-[#d9eee0] focus-visible:outline-2 focus-visible:outline-[#217a58] disabled:cursor-wait disabled:opacity-50"
                  >
                    <span className="truncate">{loadingDetailId === item.id ? "Đang tải..." : item.tenantEmail}</span>
                    <Eye size={12} aria-hidden="true" className="shrink-0" />
                  </button>
                </TableCell>
                <TableCell><span className="font-mono text-xs text-[#176746]">{item.package.code}</span><span className="ml-2 text-[#344c40]">{item.package.name}</span></TableCell>
                <TableCell><span className={`inline-flex whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold ${item.status === "ACTIVE" ? "bg-[#eaf5ee] text-[#176746]" : "bg-[#f1f2f1] text-[#52635a]"}`}>{item.status === "PENDING" ? "Đang chờ" : item.status === "ACTIVE" ? "Đang hoạt động" : "Đã hủy"}</span></TableCell>
                <TableCell className="whitespace-nowrap text-[#587267] tabular-nums">{formatDate(item.createdAt)}</TableCell>
                <TableCell>
                  {item.status === "CANCELLED" ? (
                    <Button type="button" variant="ghost" size="sm" disabled={reactivatingIds.includes(item.id)} aria-busy={reactivatingIds.includes(item.id)} onClick={() => onReactivate(item)} aria-label={`Kích hoạt lại đăng ký của ${item.tenantEmail}`} className="text-[#217a58] hover:bg-[#eaf5ee] disabled:opacity-100">{reactivatingIds.includes(item.id) ? "Đang xử lý..." : "Kích hoạt lại"}</Button>
                  ) : (
                    <Button type="button" variant="ghost" size="sm" onClick={() => onCancelRegistration(item)} aria-label={`Hủy đăng ký của ${item.tenantEmail}`} className="text-[#b42318] hover:bg-[#fff4f2]">Hủy gói</Button>
                  )}
                  {item.status === "ACTIVE" && (item.package.code === "HC_PRO" || item.package.code === "HC_FREE") && (
                    <Button type="button" variant="ghost" size="icon"
                      onClick={() => onChangePackage(item)}
                      title={item.package.code === "HC_PRO" ? "Hạ cấp" : "Nâng cấp lên Pro"}
                      aria-label={`${item.package.code === "HC_PRO" ? "Hạ cấp" : "Nâng cấp lên Pro"} đăng ký của ${item.tenantEmail}`}
                      aria-busy={changingPackageId === item.id}
                      className="h-8 w-auto gap-1.5 px-2.5 text-xs text-[#217a58] hover:bg-[#eaf5ee] hover:text-[#176746]">
                      {changingPackageId === item.id && <LoaderCircle size={14} aria-hidden="true" className="motion-safe:animate-spin" />}
                      {item.package.code === "HC_PRO" ? "Down to Free" : "Up to Pro"}
                    </Button>
                  )}
                  {item.status === "PENDING" && (
                    <Button type="button" variant="ghost" size="icon" onClick={() => onActivate(item)}
                      title="Kích hoạt" aria-label={`Kích hoạt đăng ký của ${item.tenantEmail}`}
                      className="size-8 text-[#217a58] hover:bg-[#eaf5ee] hover:text-[#176746]">
                      <CirclePlay size={16} aria-hidden="true" />
                    </Button>
                  )}
                </TableCell>
              </TableRow>
            ))}
            {!loading && rows.length === 0 && <TableRow><TableCell colSpan={6} className="py-10 text-center text-[#587267]">{hasError ? "Không thể tải danh sách đăng ký." : "Không có đăng ký nào để hiển thị."}</TableCell></TableRow>}
          </TableBody>
        </Table>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
        <p className="text-sm text-[#587267]" aria-live="polite">{refreshing ? "Đang cập nhật danh sách..." : pagination && !hasError ? `Hiển thị ${rows.length}/${pagination.total} đăng ký` : ""}</p>
        {pagination && pagination.totalPages > 0 && !hasError && <Pagination className="ml-auto mr-0 w-auto justify-end"><PaginationContent>
          <PaginationItem><PaginationPrevious href="#" aria-disabled={!pagination.hasPrevious || busy} tabIndex={pagination.hasPrevious && !busy ? 0 : -1} className={!pagination.hasPrevious || busy ? "pointer-events-none opacity-40" : undefined} onClick={(event) => changePage(event, pagination.page - 1)} /></PaginationItem>
          {pages.map((page) => <PaginationItem key={page}><PaginationLink href="#" isActive={page === pagination.page} onClick={(event) => changePage(event, page)}>{page}</PaginationLink></PaginationItem>)}
          <PaginationItem><PaginationNext href="#" aria-disabled={!pagination.hasNext || busy} tabIndex={pagination.hasNext && !busy ? 0 : -1} className={!pagination.hasNext || busy ? "pointer-events-none opacity-40" : undefined} onClick={(event) => changePage(event, pagination.page + 1)} /></PaginationItem>
        </PaginationContent></Pagination>}
      </div>
    </div>
  );
}
