import { useRef } from "react";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { selectClassName, statusLabels } from "../user-utils";
import type { UsersToolbarProps } from "../types";
import { TenantSelect } from "./tenant-select";

export function UsersToolbar({ filters, errors, onChange, onReset, onTenantsLoaded, children }: UsersToolbarProps) {
  const filterDialogRef = useRef<HTMLDialogElement>(null);
  return <section aria-label="Bộ lọc user" className="mt-2"><div className="flex flex-wrap items-center gap-3">
    <div className="relative min-w-48 flex-1 sm:max-w-64"><Search size={17} aria-hidden="true" className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#587267]" /><Input className="h-11 rounded-xl border-[#e0e9e2] bg-white pl-10 shadow-none" aria-label="Tìm tên hoặc email" id="users-search" type="search" value={filters.search} onChange={(event) => onChange("search", event.target.value)} placeholder="Tìm tên hoặc email..." /></div>
    <div><select aria-label="Trạng thái" id="users-status" className={`${selectClassName} h-11 w-auto rounded-xl`} value={filters.status} onChange={(event) => onChange("status", event.target.value)}><option value="">Chưa xóa (mặc định)</option>{Object.entries(statusLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></div>
    <Button type="button" variant="outline" aria-haspopup="dialog" aria-controls="users-filter-dialog" className="h-11 rounded-xl border-[#e0e9e2] bg-white text-[#587267]" onClick={() => filterDialogRef.current?.showModal()}><SlidersHorizontal size={15} aria-hidden="true" />Bộ lọc nâng cao{Object.entries(filters).filter(([key,value]) => key !== "search" && key !== "status" && value).length > 0 && <span className="size-2 rounded-full bg-[#217a58]" aria-label="Đang áp dụng bộ lọc nâng cao" />}</Button>
    <div className="ml-auto flex flex-wrap items-center gap-2">{children}</div></div>
    <dialog ref={filterDialogRef} id="users-filter-dialog" aria-labelledby="users-filter-title" className="m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-2xl overflow-y-auto rounded-2xl border-0 bg-white p-0 text-[#173c32] shadow-2xl backdrop:bg-black/40">
      <div className="flex items-center justify-between gap-3 border-b border-[#e9f0eb] bg-[#f5f9f6] px-5 py-4">
        <div className="flex items-center gap-3"><span className="grid size-9 place-items-center rounded-lg bg-[#e4f2e8] text-[#217a58]"><SlidersHorizontal size={18} aria-hidden="true" /></span><h2 id="users-filter-title" className="text-lg font-bold">Bộ lọc nâng cao</h2></div>
        <Button type="button" variant="outline" size="sm" aria-label="Đóng bộ lọc" className="size-9 rounded-lg border-[#dde9df] bg-white p-0" onClick={() => filterDialogRef.current?.close()}><X size={16} aria-hidden="true" /></Button>
      </div>
      <div className="grid gap-4 p-5 sm:grid-cols-2">
    <div className="sm:col-span-2"><TenantSelect id="users-tenant-filter" value={filters.tenant_id} onChange={(id) => onChange("tenant_id", id)} onTenantsLoaded={onTenantsLoaded} /></div>
    <div className="sm:col-span-2"><label htmlFor="users-tenant-id" className="mb-2 block text-sm font-medium">Hoặc nhập UUID tenant (kể cả tenant ngừng hoạt động/đã xóa)</label><Input id="users-tenant-id" value={filters.tenant_id} onChange={(event) => onChange("tenant_id", event.target.value)} aria-invalid={Boolean(errors.tenant_id)} aria-describedby={errors.tenant_id ? "users-tenant-id-error" : undefined} placeholder="UUID tenant" />{errors.tenant_id && <p id="users-tenant-id-error" role="alert" className="mt-1 text-sm text-red-700">{errors.tenant_id}</p>}</div>
    {([["created_from", "Ngày tạo từ"], ["created_to", "Ngày tạo đến"], ["updated_from", "Ngày cập nhật từ"], ["updated_to", "Ngày cập nhật đến"]] as const).map(([field, label]) => <div key={field} className="min-w-0"><label htmlFor={`users-${field}`} className="mb-2 block text-sm font-medium">{label}</label><Input id={`users-${field}`} className="block h-10 min-w-0 max-w-full rounded-lg border-[#dfe9e2] shadow-none" type="date" value={filters[field]} onChange={(event) => onChange(field, event.target.value)} aria-invalid={Boolean(errors[field])} aria-describedby={errors[field] ? `users-${field}-error` : undefined} />{errors[field] && <p id={`users-${field}-error`} role="alert" className="mt-1 text-sm text-red-700">{errors[field]}</p>}</div>)}
      </div>
      <div className="flex justify-between gap-3 border-t border-[#e9f0eb] px-5 py-4"><Button type="button" variant="outline" className="rounded-xl" onClick={onReset}>Xóa bộ lọc</Button><Button type="button" className="rounded-xl bg-[#217a58] text-white hover:bg-[#19694b]" onClick={() => filterDialogRef.current?.close()}>Đóng</Button></div>
    </dialog>
  </section>;
}
