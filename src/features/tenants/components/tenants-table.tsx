import { useRef, type MouseEvent } from "react";
import { Eye, LoaderCircle, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import { ItemsPerPageSelect } from "@/components/items-per-page-select";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { Tenant, TenantPagination } from "../types";
import { PackageConfirmationDialog, type PackageConfirmationHandle } from "@/features/packages/components/package-confirmation-dialog";

interface Props {
  rows: Tenant[];
  pagination: TenantPagination | null;
  loading: boolean;
  hasError: boolean;
  selectedIds: string[];
  onToggleSelection: (ids: string[], checked: boolean) => void;
  onPageChange: (page: number) => void;
  itemsPerPage: number;
  onItemsPerPageChange: (value: number) => void;
  onEdit: (tenant: Tenant) => void;
  loadingDetailId: string | null;
  onChangeStatus: (tenant: Tenant) => void;
  changingStatusId: string | null;
  onRestore: (tenant: Tenant) => void;
  restoringId: string | null;
}

const headingClassName =
  "whitespace-nowrap text-xs font-bold uppercase tracking-[0.08em] text-[#344c40]";
const labels = {
  ACTIVE: "Đang hoạt động",
  INACTIVE: "Ngừng hoạt động",
  DELETED: "Đã xóa",
  EXCEEDED: "Vượt giới hạn user",
};

function formatDate(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "—"
    : new Intl.DateTimeFormat("vi-VN", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
      }).format(date);
}

export function TenantsTable({
  rows,
  pagination,
  loading,
  hasError,
  selectedIds,
  onToggleSelection,
  onPageChange,
  itemsPerPage,
  onItemsPerPageChange,
  onEdit,
  loadingDetailId,
  onChangeStatus,
  changingStatusId,
  onRestore,
  restoringId,
}: Props) {
  const confirmationRef = useRef<PackageConfirmationHandle>(null);

  async function confirmAction(tenant: Tenant, restore = false) {
    const action = restore ? "Khôi phục" : tenant.status === "ACTIVE" ? "Ngừng hoạt động" : "Kích hoạt";
    const confirmed = await confirmationRef.current?.confirm({
      title: `Xác nhận ${action.toLowerCase()} tenant?`,
      description: restore
        ? `Bạn có muốn khôi phục tenant ${tenant.name} về trạng thái ngừng hoạt động?`
        : `Bạn có muốn ${action.toLowerCase()} tenant ${tenant.name}?`,
      confirmLabel: action,
    });
    if (confirmed) {
      if (restore) onRestore(tenant);
      else onChangeStatus(tenant);
    }
  }

  const visibleIds = rows
    .filter((item) => item.status !== "DELETED")
    .map((item) => item.id);
  const selectedVisibleCount = visibleIds.filter((id) =>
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
      !pagination ||
      nextPage < 1 ||
      nextPage > pagination.totalPages ||
      nextPage === pagination.page
    )
      return;
    onPageChange(nextPage);
  }

  return (
    <div className="mt-6 overflow-hidden rounded-2xl bg-white shadow-[0_12px_32px_rgba(23,60,50,0.055)]">
      <div className="overflow-x-auto">
        <Table className="min-w-[1040px]" aria-busy={loading}>
          <TableCaption>Danh sách tenant</TableCaption>
          <TableHeader className="bg-[#f5f9f6]">
            <TableRow className="hover:bg-[#f5f9f6]">
              <TableHead scope="col" className="w-12 px-4">
                <input
                  type="checkbox"
                  aria-label="Chọn tất cả tenant chưa xóa đang hiển thị"
                  disabled={loading || visibleIds.length === 0}
                  checked={
                    visibleIds.length > 0 &&
                    selectedVisibleCount === visibleIds.length
                  }
                  ref={(node) => {
                    if (node)
                      node.indeterminate =
                        selectedVisibleCount > 0 &&
                        selectedVisibleCount < visibleIds.length;
                  }}
                  onChange={(event) =>
                    onToggleSelection(visibleIds, event.target.checked)
                  }
                  className="size-4 cursor-pointer accent-[#217a58]"
                />
              </TableHead>
              <TableHead scope="col" className={headingClassName}>
                Slug
              </TableHead>
              <TableHead scope="col" className={headingClassName}>
                Tên tenant
              </TableHead>
              <TableHead scope="col" className={headingClassName}>
                Email
              </TableHead>
              <TableHead scope="col" className={headingClassName}>
                Trạng thái
              </TableHead>
              <TableHead scope="col" className={headingClassName}>
                Ngày tạo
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
                    Đang tải danh sách tenant...
                  </span>
                </TableCell>
              </TableRow>
            )}
            {!loading &&
              rows.map((tenant) => (
                <TableRow key={tenant.id} className="h-16">
                  <TableCell className="w-12 px-4">
                    <input
                      type="checkbox"
                      aria-label={`Chọn tenant ${tenant.name}`}
                      disabled={tenant.status === "DELETED"}
                      checked={selectedIds.includes(tenant.id)}
                      onChange={(event) =>
                        onToggleSelection([tenant.id], event.target.checked)
                      }
                      className="size-4 cursor-pointer accent-[#217a58] disabled:cursor-not-allowed disabled:opacity-40"
                    />
                  </TableCell>
                  <TableCell>
                    <button
                      type="button"
                      disabled={loadingDetailId !== null}
                      onClick={() => onEdit(tenant)}
                      aria-label={`Xem chi tiết tenant ${tenant.name}`}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#eaf5ee] px-2.5 py-1 font-mono text-xs font-bold tracking-wide text-[#176746] underline underline-offset-2 hover:bg-[#d9eee0] focus-visible:outline-2 focus-visible:outline-[#217a58] disabled:cursor-wait disabled:opacity-50"
                    >
                      {loadingDetailId === tenant.id
                        ? "Đang tải..."
                        : tenant.slug}
                      <Eye size={12} aria-hidden="true" />
                    </button>
                  </TableCell>
                  <TableCell className="font-medium text-[#173c32]">
                    {tenant.name}
                  </TableCell>
                  <TableCell className="text-[#587267]">
                    {tenant.email}
                  </TableCell>
                  <TableCell>
                    <span
                      className={`inline-flex whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold ${tenant.status === "ACTIVE" ? "bg-[#eaf5ee] text-[#176746]" : tenant.status === "DELETED" ? "bg-[#fff4f2] text-[#b42318]" : tenant.status === "EXCEEDED" ? "bg-[#fff7e6] text-[#92520a]" : "bg-[#f1f2f1] text-[#52635a]"}`}
                    >
                      {labels[tenant.status]}
                    </span>
                  </TableCell>
                  <TableCell className="whitespace-nowrap text-[#587267] tabular-nums">
                    {formatDate(tenant.createdAt)}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center justify-center gap-2">
                      {tenant.status === "DELETED" ? (
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          disabled={restoringId !== null}
                          onClick={() => void confirmAction(tenant, true)}
                          className="rounded-lg border-[#dce9df] text-[#217a58] hover:bg-[#f0f7f2]"
                        >
                          <RotateCcw size={15} aria-hidden="true" />{" "}
                          {restoringId === tenant.id
                            ? "Đang khôi phục..."
                            : "Khôi phục"}
                        </Button>
                      ) : (
                        <Switch
                          checked={tenant.status === "ACTIVE"}
                          disabled={changingStatusId !== null}
                          onCheckedChange={() => void confirmAction(tenant)}
                          aria-label={
                            changingStatusId === tenant.id
                              ? `Đang cập nhật trạng thái tenant ${tenant.name}`
                              : `${tenant.status === "ACTIVE" ? "Ngừng hoạt động" : "Kích hoạt"} tenant ${tenant.name}`
                          }
                          className="disabled:opacity-100"
                        />
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            {!loading && rows.length === 0 && (
              <TableRow>
                <TableCell
                  colSpan={7}
                  className="py-10 text-center text-[#587267]"
                >
                  {hasError
                    ? "Không thể tải danh sách tenant."
                    : "Không có tenant nào để hiển thị."}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-4">
        <div className="flex flex-wrap items-center gap-4">
          <ItemsPerPageSelect value={itemsPerPage} onChange={onItemsPerPageChange} />
          <p className="min-h-5 text-sm text-[#587267]">
            {pagination && !loading && !hasError
              ? `Hiển thị ${rows.length}/${pagination.total} tenant`
              : null}
          </p>
        </div>
        {pagination && !loading && !hasError && (
          <Pagination className="ml-auto mr-0 w-auto justify-end">
            <PaginationContent>
              <PaginationItem>
                <PaginationPrevious
                  href="#"
                  aria-disabled={!pagination.hasPrevious}
                  tabIndex={pagination.hasPrevious ? 0 : -1}
                  className={
                    !pagination.hasPrevious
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
                    className="border-[#dce9df] text-[#217a58]"
                    onClick={(event) => changePage(event, number)}
                  >
                    {number}
                  </PaginationLink>
                </PaginationItem>
              ))}
              <PaginationItem>
                <PaginationNext
                  href="#"
                  aria-disabled={!pagination.hasNext}
                  tabIndex={pagination.hasNext ? 0 : -1}
                  className={
                    !pagination.hasNext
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
      <PackageConfirmationDialog ref={confirmationRef} />
    </div>
  );
}
