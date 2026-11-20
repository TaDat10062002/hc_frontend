import { useRef } from "react";
import { Plus, Search, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { TenantStatusFilter } from "./tenant-status-filter";
import type { TenantStatusFilter as StatusFilterValue } from "../types";

interface TenantsToolbarProps {
  searchValue: string;
  onSearchChange: (value: string) => void;
  onSearchClear: () => void;
  status: StatusFilterValue;
  onStatusChange: (status: StatusFilterValue) => void;
  selectedCount: number;
  onCreate: () => void;
  onDelete: () => void;
}

export function TenantsToolbar({
  searchValue,
  onSearchChange,
  onSearchClear,
  status,
  onStatusChange,
  selectedCount,
  onCreate,
  onDelete,
}: TenantsToolbarProps) {
  const searchInputRef = useRef<HTMLInputElement>(null);

  return (
    <div className="mt-2 flex flex-wrap items-center justify-between gap-4">
      <div className="flex w-full flex-wrap items-center gap-3 sm:w-auto">
        <div className="relative min-w-[180px] max-w-[260px] flex-1 sm:w-60 sm:flex-none">
          <Search
            size={17}
            aria-hidden="true"
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#587267]"
          />
          <Input
            ref={searchInputRef}
            aria-label="Tìm tenant theo tên hoặc slug"
            placeholder="Tìm theo tên hoặc slug..."
            value={searchValue}
            onChange={(event) => onSearchChange(event.target.value)}
            className="h-11 rounded-xl border-[#e0e9e2] bg-white pl-10 pr-12 shadow-none focus-visible:border-[#217a58] focus-visible:ring-[#217a58]/15"
          />
          {searchValue && (
            <button
              type="button"
              aria-label="Xóa nội dung tìm kiếm"
              onClick={() => {
                onSearchClear();
                searchInputRef.current?.focus();
              }}
              className="absolute right-0 top-1/2 flex size-11 -translate-y-1/2 items-center justify-center rounded-xl text-[#587267] hover:text-[#173c32] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#217a58]"
            >
              <X size={16} aria-hidden="true" />
            </button>
          )}
        </div>
        <TenantStatusFilter value={status} onChange={onStatusChange} />
      </div>
      {selectedCount > 0 && (
        <div className="ml-auto flex items-center gap-3">
          <p className="text-sm text-[#587267]">
            Đã chọn {selectedCount} tenant
          </p>
          <Button
            type="button"
            variant="outline"
            className="h-11 rounded-xl border-[#f1cfca] text-[#b42318] hover:bg-[#fff4f2]"
            onClick={onDelete}
          >
            <Trash2 size={16} aria-hidden="true" /> Xóa đã chọn
          </Button>
        </div>
      )}
      <Button
        type="button"
        className="h-11 w-auto shrink-0 rounded-xl bg-[#217a58] px-4 text-white shadow-sm hover:bg-[#19694b] focus-visible:ring-[#217a58]"
        onClick={onCreate}
      >
        <Plus size={17} aria-hidden="true" /> Tạo tenant
      </Button>
    </div>
  );
}
