import { Plus, Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { TenantStatusFilter } from "../types";

interface Props {
  search: string;
  status: TenantStatusFilter;
  onSearchChange: (value: string) => void;
  onStatusChange: (value: TenantStatusFilter) => void;
  onCreate: () => void;
}

export function TenantsToolbar({ search, status, onSearchChange, onStatusChange, onCreate }: Props) {
  return (
    <div className="mt-2 flex flex-wrap items-center justify-between gap-4">
      <div className="flex w-full flex-wrap items-center gap-3 sm:w-auto">
        <div className="relative min-w-[220px] flex-1 sm:w-64 sm:flex-none">
          <Search size={17} aria-hidden="true" className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#587267]" />
          <Input
            aria-label="Tìm tenant theo tên hoặc slug"
            placeholder="Tìm theo tên hoặc slug..."
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
            className="h-11 rounded-xl border-[#e0e9e2] bg-white pl-10 pr-10"
          />
          {search && (
            <button type="button" aria-label="Xóa tìm kiếm" onClick={() => onSearchChange("")} className="absolute right-1 top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-lg text-[#587267] focus-visible:outline-2 focus-visible:outline-[#217a58]">
              <X size={16} aria-hidden="true" />
            </button>
          )}
        </div>
        <select
          aria-label="Lọc trạng thái tenant"
          value={status ?? ""}
          onChange={(event) => onStatusChange((event.target.value || null) as TenantStatusFilter)}
          className="h-11 rounded-xl border border-[#e0e9e2] bg-white px-4 text-sm text-[#344c40] focus-visible:outline-2 focus-visible:outline-[#217a58]"
        >
          <option value="">Tất cả đang sử dụng</option>
          <option value="ACTIVE">Đang hoạt động</option>
          <option value="INACTIVE">Ngừng hoạt động</option>
          <option value="DELETED">Đã xóa</option>
        </select>
      </div>
      <Button type="button" onClick={onCreate} className="h-11 rounded-xl bg-[#217a58] px-4 text-white hover:bg-[#19694b]">
        <Plus size={17} aria-hidden="true" /> Tạo tenant
      </Button>
    </div>
  );
}
