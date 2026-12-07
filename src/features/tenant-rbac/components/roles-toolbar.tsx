import { Plus, Search, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { TenantSelect } from "@/features/users/components/tenant-select";
import type { RolesToolbarProps } from "../types";

export function RolesToolbar({ tenantId, onTenantChange, searchValue, onSearchChange, selectedCount, onCreate, onDelete }: RolesToolbarProps) {
  return (
    <div className="mt-2 flex flex-wrap items-center justify-between gap-4">
      <div className="flex w-full flex-wrap items-center gap-3 sm:w-auto">
        <div className="w-64 max-w-full [&_button]:h-11 [&_button]:rounded-xl">
          <TenantSelect id="roles-tenant" hideLabel required value={tenantId} onChange={onTenantChange} />
        </div>
        <div className="relative min-w-[180px] max-w-[260px] flex-1 sm:w-60 sm:flex-none">
          <Search size={17} aria-hidden="true" className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#587267]" />
          <Input aria-label="Tìm role theo code hoặc tên" placeholder="Tìm theo code hoặc tên..." maxLength={150} disabled={!tenantId} value={searchValue} onChange={(event) => onSearchChange(event.target.value)} className="h-11 rounded-xl border-[#e0e9e2] bg-white pl-10 pr-12 shadow-none focus-visible:border-[#217a58] focus-visible:ring-[#217a58]/15" />
          {searchValue && (
            <button type="button" aria-label="Xóa nội dung tìm kiếm" onClick={() => onSearchChange("")} className="absolute right-0 top-1/2 flex size-11 -translate-y-1/2 items-center justify-center rounded-xl text-[#587267] hover:text-[#173c32] focus-visible:outline-2 focus-visible:outline-[#217a58]">
              <X size={16} aria-hidden="true" />
            </button>
          )}
        </div>
      </div>
      <div className="ml-auto flex flex-wrap items-center gap-3">
        {selectedCount > 0 && (
          <>
            <p className="text-sm text-[#587267]">Đã chọn {selectedCount} role</p>
            <Button type="button" variant="outline" className="h-11 rounded-xl border-[#f1cfca] text-[#b42318] hover:bg-[#fff4f2]" onClick={onDelete}>
              <Trash2 size={16} aria-hidden="true" /> Xóa đã chọn
            </Button>
          </>
        )}
        <Button type="button" disabled={!tenantId} className="h-11 rounded-xl bg-[#217a58] px-4 text-white shadow-sm hover:bg-[#19694b]" onClick={onCreate}>
          <Plus size={17} aria-hidden="true" /> Tạo role
        </Button>
      </div>
    </div>
  );
}
