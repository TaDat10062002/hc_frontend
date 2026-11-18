import { useRef } from "react";
import { Plus, Search, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { RegistrationStatusFilter } from "./registration-status-filter";
import type { RegistrationStatus } from "../types";

interface Props {
  status: RegistrationStatus | null;
  searchValue: string;
  onStatusChange: (value: RegistrationStatus | null) => void;
  onSearchChange: (value: string) => void;
  onSearchClear: () => void;
  selectedCount: number;
  onDelete: () => void;
  onCreate: () => void;
}

export function RegistrationsToolbar({ status, searchValue, onStatusChange, onSearchChange, onSearchClear, selectedCount, onDelete, onCreate }: Props) {
  const searchInputRef = useRef<HTMLInputElement>(null);
  return (
    <div className="mt-2 flex flex-wrap items-end justify-between gap-4">
      <div className="flex w-full flex-wrap items-end gap-3 sm:w-auto">
        <div className="relative min-w-[180px] max-w-[260px] flex-1 sm:w-60 sm:flex-none">
          <Search size={17} aria-hidden="true" className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#587267]" />
          <Input
            ref={searchInputRef}
            type="search"
            aria-label="Tìm đăng ký theo email hoặc gói"
            placeholder="Tìm email hoặc gói..."
            value={searchValue}
            onChange={(event) => onSearchChange(event.target.value)}
            className="h-11 rounded-xl border-[#e0e9e2] bg-white pl-10 pr-12 shadow-none focus-visible:border-[#217a58] focus-visible:ring-[#217a58]/15"
          />
          {searchValue && (
            <button
              type="button"
              aria-label="Xóa nội dung tìm kiếm"
              onClick={() => { onSearchClear(); searchInputRef.current?.focus(); }}
              className="absolute right-0 top-1/2 flex size-11 -translate-y-1/2 items-center justify-center rounded-xl text-[#587267] hover:text-[#173c32] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#217a58]"
            >
              <X size={16} aria-hidden="true" />
            </button>
          )}
        </div>
        <RegistrationStatusFilter value={status} onChange={onStatusChange} />
      </div>
      {selectedCount > 0 && (
        <div className="ml-auto flex items-center gap-3">
          <p className="text-sm text-[#587267]">Đã chọn {selectedCount} đăng ký</p>
          <Button type="button" variant="outline" onClick={onDelete} className="h-11 rounded-xl border-[#f1cfca] text-[#b42318] hover:bg-[#fff4f2]">
            <Trash2 size={16} aria-hidden="true" /> Xóa đã chọn
          </Button>
        </div>
      )}
      <Button type="button" onClick={onCreate} className="h-10 rounded-xl bg-[#217a58] px-4 text-white hover:bg-[#19694b]">
        <Plus size={17} aria-hidden="true" /> Tạo đăng ký
      </Button>
    </div>
  );
}
