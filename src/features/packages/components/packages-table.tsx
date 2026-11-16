import { ArrowDown, ArrowUp, ArrowUpDown, Pencil } from "lucide-react";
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
import type {
  PackageRow,
  PackageSort,
  PackageSortField,
  PackageStatusFilter,
} from "../types";

const headingClassName =
  "whitespace-nowrap text-xs font-bold uppercase tracking-[0.08em] text-[#344c40]";

interface PackagesTableProps {
  rows: PackageRow[];
  status: PackageStatusFilter;
  sort: PackageSort;
  selectedCodes: string[];
  onToggleSelection: (codes: string[], checked: boolean) => void;
  onEdit: (item: PackageRow) => void;
  onSort: (field: PackageSortField) => void;
}

function dateKey(value: string) {
  const [day, month, year] = value.split("/").map(Number);
  return year * 10000 + month * 100 + day;
}

export function PackagesTable({
  rows,
  status,
  sort,
  selectedCodes,
  onToggleSelection,
  onEdit,
  onSort,
}: PackagesTableProps) {
  const visiblePackages = rows
    .filter((item) => status === null || item.status === status)
    .sort((a, b) => {
      if (!sort) return 0;
      const difference = dateKey(a[sort.field]) - dateKey(b[sort.field]);
      return sort.direction === "asc" ? difference : -difference;
    });
  const visibleCodes = visiblePackages.map((item) => item.code);
  const selectedVisibleCount = visibleCodes.filter((code) =>
    selectedCodes.includes(code),
  ).length;

  function sortIcon(field: PackageSortField) {
    if (sort?.field !== field)
      return <ArrowUpDown size={15} aria-hidden="true" />;
    return sort.direction === "asc" ? (
      <ArrowUp size={15} aria-hidden="true" />
    ) : (
      <ArrowDown size={15} aria-hidden="true" />
    );
  }

  return (
    <div className="mt-6 overflow-hidden rounded-2xl bg-white shadow-[0_12px_32px_rgba(23,60,50,0.055)]">
      <Table className="min-w-[1180px]">
        <TableCaption>
          Dữ liệu minh họa · {visiblePackages.length} gói
        </TableCaption>
        <TableHeader className="bg-[#f5f9f6]">
          <TableRow className="hover:bg-[#f5f9f6]">
            <TableHead scope="col" className="w-12 px-4">
              <input
                type="checkbox"
                aria-label="Chọn tất cả gói đang hiển thị"
                disabled={visibleCodes.length === 0}
                checked={
                  visibleCodes.length > 0 &&
                  selectedVisibleCount === visibleCodes.length
                }
                ref={(node) => {
                  if (node)
                    node.indeterminate =
                      selectedVisibleCount > 0 &&
                      selectedVisibleCount < visibleCodes.length;
                }}
                onChange={(event) =>
                  onToggleSelection(visibleCodes, event.target.checked)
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
            <TableHead
              scope="col"
              aria-sort={
                sort?.field === "created_at"
                  ? sort.direction === "asc"
                    ? "ascending"
                    : "descending"
                  : "none"
              }
              className={headingClassName}
            >
              <span className="inline-flex items-center gap-1">
                Ngày tạo
                <button
                  type="button"
                  aria-label="Sắp xếp theo ngày tạo"
                  className="grid size-8 place-items-center rounded-md text-[#587267] hover:bg-[#e7f0e9] focus-visible:outline-2 focus-visible:outline-[#217a58]"
                  onClick={() => onSort("created_at")}
                >
                  {sortIcon("created_at")}
                </button>
              </span>
            </TableHead>
            <TableHead
              scope="col"
              aria-sort={
                sort?.field === "updated_at"
                  ? sort.direction === "asc"
                    ? "ascending"
                    : "descending"
                  : "none"
              }
              className={headingClassName}
            >
              <span className="inline-flex items-center gap-1">
                Ngày cập nhật
                <button
                  type="button"
                  aria-label="Sắp xếp theo ngày cập nhật"
                  className="grid size-8 place-items-center rounded-md text-[#587267] hover:bg-[#e7f0e9] focus-visible:outline-2 focus-visible:outline-[#217a58]"
                  onClick={() => onSort("updated_at")}
                >
                  {sortIcon("updated_at")}
                </button>
              </span>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {visiblePackages.map((item) => (
            <TableRow key={item.code} className="h-16">
              <TableCell className="w-12 px-4">
                <input
                  type="checkbox"
                  aria-label={`Chọn gói ${item.name}`}
                  checked={selectedCodes.includes(item.code)}
                  onChange={(event) =>
                    onToggleSelection([item.code], event.target.checked)
                  }
                  className="size-4 cursor-pointer accent-[#217a58]"
                />
              </TableCell>
              <TableCell>
                <button
                  type="button"
                  onClick={() => onEdit(item)}
                  aria-label={`Chỉnh sửa gói ${item.name}`}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#eaf5ee] px-2.5 py-1 font-mono text-xs font-bold tracking-wide text-[#176746] underline underline-offset-2 hover:bg-[#d9eee0] focus-visible:outline-2 focus-visible:outline-[#217a58]"
                >
                  {item.code}
                  <Pencil size={12} aria-hidden="true" className="shrink-0" />
                </button>
              </TableCell>
              <TableCell className="font-medium text-[#173c32]">
                {item.name}
              </TableCell>
              <TableCell className="text-[#587267]">
                {item.description}
              </TableCell>
              <TableCell className="text-right tabular-nums">
                {item.maxUser}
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
                {item.created_at}
              </TableCell>
              <TableCell className="whitespace-nowrap text-[#587267] tabular-nums">
                {item.updated_at}
              </TableCell>
            </TableRow>
          ))}
          {visiblePackages.length === 0 && (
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
          Hiển thị {visiblePackages.length}/{rows.length} gói
        </p>
        <Pagination className="ml-auto mr-0 w-auto justify-end">
          <PaginationContent>
            <PaginationItem>
              <PaginationPrevious
                aria-disabled="true"
                className="pointer-events-none opacity-40"
              />
            </PaginationItem>
            <PaginationItem>
              <PaginationLink
                isActive
                className="border-[#dce9df] text-[#217a58]"
              >
                1
              </PaginationLink>
            </PaginationItem>
            <PaginationItem>
              <PaginationNext
                aria-disabled="true"
                className="pointer-events-none opacity-40"
              />
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      </div>
    </div>
  );
}
