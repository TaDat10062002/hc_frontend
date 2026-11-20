import { useRef } from "react";
import { Search, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import type { UsersToolbarProps } from "../types";
import { TenantSelect } from "./tenant-select";
import { UserStatusFilter } from "./user-status-filter";

export function UsersToolbar({
  filters,
  onChange,
  onTenantsLoaded,
  children,
}: UsersToolbarProps) {
  const searchInputRef = useRef<HTMLInputElement>(null);
  return (
    <section aria-label="Bộ lọc user" className="mt-2">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex w-full flex-wrap items-center gap-3 sm:w-auto">
          <div className="relative min-w-[180px] max-w-[260px] flex-1 sm:w-60 sm:flex-none">
            <Search size={17} aria-hidden="true" className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#587267]" />
            <Input ref={searchInputRef} id="users-search" type="text" aria-label="Tìm tên hoặc email" placeholder="Tìm tên hoặc email..." value={filters.search} onChange={(event) => onChange("search", event.target.value)} className="h-11 rounded-xl border-[#e0e9e2] bg-white pl-10 pr-12 shadow-none focus-visible:border-[#217a58] focus-visible:ring-[#217a58]/15" />
            {filters.search && <button type="button" aria-label="Xóa nội dung tìm kiếm" onClick={() => { onChange("search", ""); searchInputRef.current?.focus(); }} className="absolute right-0 top-1/2 flex size-11 -translate-y-1/2 items-center justify-center rounded-xl text-[#587267] hover:text-[#173c32] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#217a58]"><X size={16} aria-hidden="true" /></button>}
          </div>
          <UserStatusFilter
            value={filters.status}
            onChange={(value) => onChange("status", value)}
          />
          <div className="w-56 max-w-full [&_button]:h-11 [&_button]:rounded-xl">
            <TenantSelect id="users-tenant-filter" hideLabel value={filters.tenant_id} onChange={(id) => onChange("tenant_id", id)} onTenantsLoaded={onTenantsLoaded} />
          </div>
        </div>
        <div className="ml-auto flex flex-wrap items-center gap-2">
          {children}
        </div>
      </div>
    </section>
  );
}
