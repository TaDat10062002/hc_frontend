import type { MouseEvent } from "react";
import { Eye, Pencil } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { PackagePagination, PackageSummary } from "../types";

const headingClassName =
  "whitespace-nowrap text-xs font-bold uppercase tracking-[0.08em] text-[#344c40]";

interface PackagesTableProps {
  rows: PackageSummary[];
  pagination: PackagePagination;
  selectedIds: string[];
  onToggleSelection: (ids: string[], checked: boolean) => void;
  onPageChange: (page: number) => void;
  onEdit: (item: PackageSummary) => void;
  loadingDetailId: string | null;
  onChangeStatus: (item: PackageSummary) => void;
  changingStatusId: string | null;
}

export function formatPackageDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(date);
}

export function PackagesTable({
  rows,
  pagination,
  selectedIds,
  onToggleSelection,
  onPageChange,
  onEdit,
  loadingDetailId,
  onChangeStatus,
  changingStatusId,
}: PackagesTableProps) {
  const visibleIds = rows
    .filter((item) => item.status === "INACTIVE")
    .map((item) => item.id);
  const selectedVisibleCount = visibleIds.filter((id) =>
    selectedIds.includes(id),
  ).length;
  const pageStart = Math.min(
    Math.max(1, pagination.page - 2),
    Math.max(1, pagination.totalPages - 4),
  );
  const pageNumbers = Array.from(
    { length: Math.min(5, pagination.totalPages) },
    (_, index) => pageStart + index,
  );

  function changePage(event: MouseEvent<HTMLAnchorElement>, nextPage: number) {
    event.preventDefault();
    if (
      nextPage < 1 ||
      nextPage > pagination.totalPages ||
      nextPage === pagination.page
    )
      return;
    onPageChange(nextPage);
  }

  return (
    <div className="mt-6 overflow-hidden rounded-2xl bg-white shadow-[0_12px_32px_rgba(23,60,50,0.055)]">
      <Table className="min-w-[1140px]">
        <TableCaption>Danh sách gói · {pagination.total} gói</TableCaption>
        <TableHeader className="bg-[#f5f9f6]">
          <TableRow className="hover:bg-[#f5f9f6]">
            <TableHead scope="col" className="w-12 px-4">
              <input
                type="checkbox"
                aria-label="Chọn tất cả gói ngừng hoạt động đang hiển thị"
                disabled={visibleIds.length === 0}
                checked={
                  visibleIds.length > 0 &&
                  selectedVisibleCount === visibleIds.length
                }
                ref={(node) => {
                  if (node) {
                    node.indeterminate =
                      selectedVisibleCount > 0 &&
                      selectedVisibleCount < visibleIds.length;
                  }
                }}
                onChange={(event) =>
                  onToggleSelection(visibleIds, event.target.checked)
                }
                className="size-4 cursor-pointer accent-[#217a58]"
              />
            </TableHead>
            <TableHead scope="col" className={headingClassName}>
              Mã gói
            </TableHead>
            <TableHead scope="col" className={headingClassName}>
              Tên gói
            </TableHead>
            <TableHead scope="col" className={headingClassName}>
              Mô tả
            </TableHead>
            <TableHead scope="col" className={`${headingClassName} text-right`}>
              Số người dùng tối đa
            </TableHead>
            <TableHead scope="col" className={headingClassName}>
              Trạng thái
            </TableHead>
            <TableHead scope="col" className={headingClassName}>
              Ngày tạo
            </TableHead>
            <TableHead scope="col" className={`${headingClassName} text-center`}>
              Hành động
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((item) => (
            <TableRow key={item.id} className="h-16">
              <TableCell className="w-12 px-4">
                <input
                  type="checkbox"
                  aria-label={`Chọn gói ${item.name}`}
                  disabled={item.status !== "INACTIVE"}
                  checked={selectedIds.includes(item.id)}
                  onChange={(event) =>
                    onToggleSelection([item.id], event.target.checked)
                  }
                  className="size-4 cursor-pointer accent-[#217a58] disabled:cursor-not-allowed disabled:opacity-40"
                />
              </TableCell>
              <TableCell>
                <button
                  type="button"
                  disabled={loadingDetailId !== null}
                  onClick={() => onEdit(item)}
                  aria-label={`Xem cấu hình gói ${item.name}`}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#eaf5ee] px-2.5 py-1 font-mono text-xs font-bold tracking-wide text-[#176746] underline underline-offset-2 hover:bg-[#d9eee0] focus-visible:outline-2 focus-visible:outline-[#217a58] disabled:cursor-wait disabled:opacity-50"
                >
                  {loadingDetailId === item.id ? "Đang tải..." : item.code}
                  {item.status === "ACTIVE" ? (
                    <Eye size={12} aria-hidden="true" className="shrink-0" />
                  ) : (
                    <Pencil size={12} aria-hidden="true" className="shrink-0" />
                  )}
                </button>
              </TableCell>
              <TableCell className="font-medium text-[#173c32]">
                {item.name}
              </TableCell>
              <TableCell className="text-[#587267]">
                {item.description ?? "—"}
              </TableCell>
              <TableCell className="text-center tabular-nums">
                {item.maxUsers}
              </TableCell>
              <TableCell>
                <span
                  className={`inline-flex whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold ${
                    item.status === "ACTIVE"
                      ? "bg-[#eaf5ee] text-[#176746]"
                      : "bg-[#f1f2f1] text-[#52635a]"
                  }`}
                >
                  {item.status === "ACTIVE"
                    ? "Đang hoạt động"
                    : "Ngừng hoạt động"}
                </span>
              </TableCell>
              <TableCell className="whitespace-nowrap text-[#587267] tabular-nums">
                {formatPackageDate(item.createdAt)}
              </TableCell>
              <TableCell className="text-center">
                <Switch
                  checked={item.status === "ACTIVE"}
                  disabled={changingStatusId !== null}
                  onCheckedChange={() => onChangeStatus(item)}
                  aria-label={
                    changingStatusId === item.id
                      ? `Đang cập nhật trạng thái gói ${item.name}`
                      : item.status === "ACTIVE"
                        ? `Ngừng hoạt động gói ${item.name}`
                        : `Kích hoạt gói ${item.name}`
                  }
                />
              </TableCell>
            </TableRow>
          ))}
          {rows.length === 0 && (
            <TableRow>
              <TableCell
                colSpan={8}
                className="py-10 text-center text-[#587267]"
              >
                Không có gói nào để hiển thị.
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
      <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-4">
        <p className="text-sm text-[#587267]">
          Hiển thị {rows.length}/{pagination.total} gói
        </p>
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
            {pageNumbers.map((page) => (
              <PaginationItem key={page}>
                <PaginationLink
                  href="#"
                  isActive={page === pagination.page}
                  className="border-[#dce9df] text-[#217a58]"
                  onClick={(event) => changePage(event, page)}
                >
                  {page}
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
      </div>
    </div>
  );
}
