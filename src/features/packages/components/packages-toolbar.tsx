import { Plus, Search, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PackageStatusFilter } from "./package-status-filter";
import type { PackageStatusFilter as StatusFilterValue } from "../types";

interface PackagesToolbarProps {
  status: StatusFilterValue;
  onStatusChange: (status: StatusFilterValue) => void;
  selectedCount: number;
  onDeleteSelected: () => void;
  onCreate: () => void;
}

export function PackagesToolbar({ status, onStatusChange, selectedCount, onDeleteSelected, onCreate }: PackagesToolbarProps) {
  return (
    <div className="mt-2 flex flex-wrap items-center justify-between gap-4">
      <div className="flex w-full flex-wrap items-center gap-3 sm:w-auto">
        <div className="relative min-w-[160px] max-w-[220px] flex-1 sm:w-52 sm:flex-none">
          <Search
            size={17}
            aria-hidden="true"
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#587267]"
          />
          <Input
            aria-label="Tìm kiếm gói"
            placeholder="Tìm gói..."
            className="h-11 rounded-xl border-[#e0e9e2] bg-white pl-10 shadow-none focus-visible:border-[#217a58] focus-visible:ring-[#217a58]/15"
          />
        </div>
        <PackageStatusFilter value={status} onChange={onStatusChange} />
      </div>
      {selectedCount > 0 && (
        <Button type="button" variant="outline" className="ml-auto h-11 rounded-xl border-[#e5d5d3] text-[#b42318] hover:bg-[#fff3f2]" onClick={onDeleteSelected}>
          <Trash2 size={16} aria-hidden="true" /> Xóa đã chọn ({selectedCount})
        </Button>
      )}
      <Button
        type="button"
        className="h-11 w-auto shrink-0 rounded-xl bg-[#217a58] px-4 text-white shadow-sm hover:bg-[#19694b] focus-visible:ring-[#217a58]"
        onClick={onCreate}
      >
        <Plus size={17} aria-hidden="true" /> Tạo gói
      </Button>
    </div>
  );
}
