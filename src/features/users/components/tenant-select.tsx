import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { ChevronDown, LoaderCircle } from "lucide-react";
import { useActiveTenants } from "../hooks/use-active-tenants";
import { selectClassName } from "../user-utils";
import type { TenantSelectProps } from "../types";

export function TenantSelect({ id, value, selectedLabel, disabled, error, required, hideLabel = false, loadOnMount = false, wideDropdown = false, onChange, onTenantsLoaded }: TenantSelectProps) {
  const [activated, setActivated] = useState(false);
  const [open, setOpen] = useState(false);
  const [openAbove, setOpenAbove] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const optionsRef = useRef<HTMLDivElement>(null);
  const enabled = loadOnMount || activated;
  const tenants = useActiveTenants(enabled);
  const firstLoading = enabled && !tenants.items.length && !tenants.error && (tenants.loading || tenants.hasMore);
  const selected = tenants.items.find((item) => item.id === value);

  useEffect(() => { if (tenants.items.length) onTenantsLoaded?.(tenants.items); }, [tenants.items, onTenantsLoaded]);
  useEffect(() => {
    if (!open) return;
    function outside(event: PointerEvent) {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    }
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [open]);
  useEffect(() => {
    if (open && !firstLoading && !tenants.error) {
      const options = optionsRef.current;
      (options?.querySelector<HTMLButtonElement>('[aria-selected="true"]') ?? options?.querySelector<HTMLButtonElement>('[role="option"]'))?.focus({ preventScroll: true });
    }
  }, [open, firstLoading, tenants.error]);

  function close() { setOpen(false); triggerRef.current?.focus({ preventScroll: true }); }
  function openSelect() {
    const trigger = triggerRef.current?.getBoundingClientRect();
    const modal = rootRef.current?.closest("dialog")?.getBoundingClientRect();
    if (trigger) setOpenAbove((modal?.bottom ?? window.innerHeight) - trigger.bottom < 264 && trigger.top - (modal?.top ?? 0) >= 264);
    setActivated(true);
    setOpen(true);
  }
  return (
    <div ref={rootRef} className={`relative min-w-0 ${hideLabel ? "" : "space-y-2"}`} onKeyDown={(event) => {
      if (open && event.key === "Escape") { event.preventDefault(); event.stopPropagation(); close(); }
    }} onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false); }}>
      <label htmlFor={`${id}-trigger`} className={hideLabel ? "sr-only" : "block text-sm font-medium"}>Tenant{required ? " *" : ""}</label>
      <Button ref={triggerRef} id={`${id}-trigger`} type="button" variant="outline" disabled={disabled} aria-haspopup="listbox" aria-expanded={open && !disabled} aria-controls={id} aria-invalid={Boolean(error)} aria-describedby={error ? `${id}-error` : undefined} className={`${selectClassName} justify-between font-normal shadow-none`} onClick={() => { if (open) close(); else openSelect(); }} onKeyDown={(event) => {
        if (["ArrowDown", "ArrowUp"].includes(event.key)) { event.preventDefault(); openSelect(); }
      }}>
        <span className="truncate">{selected ? `${selected.name} · ${selected.email}` : value ? selectedLabel || value : required ? "Chọn tenant" : "Tất cả tenant"}</span>
        <ChevronDown size={16} aria-hidden="true" className="shrink-0 text-[#587267]" />
      </Button>
      <div hidden={!open || disabled} data-tenant-popup className={`absolute left-0 z-30 h-64 w-full max-w-[calc(100vw-4rem)] overflow-hidden rounded-xl bg-white p-1.5 shadow-[0_16px_40px_rgba(23,60,50,0.16)] ${wideDropdown ? "sm:w-[calc(200%+1rem)]" : ""} ${openAbove ? "bottom-full mb-2" : "top-full mt-2"}`}>
        <div className={firstLoading || !tenants.items.length ? "relative h-full" : "relative h-[calc(100%-3rem)]"} aria-busy={tenants.loading || firstLoading}>
          <div ref={optionsRef} id={id} role="listbox" aria-label="Chọn tenant" aria-disabled={disabled} className={`h-full overflow-y-auto ${firstLoading ? "invisible" : ""}`} onKeyDown={(event) => {
            if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) return;
            event.preventDefault();
            const options = [...event.currentTarget.querySelectorAll<HTMLButtonElement>('[role="option"]')];
            const index = options.indexOf(document.activeElement as HTMLButtonElement);
            const next = event.key === "Home" ? 0 : event.key === "End" ? options.length - 1 : Math.max(0, Math.min(options.length - 1, index + (event.key === "ArrowDown" ? 1 : -1)));
            options[next]?.focus();
          }}>
            {[
              { id: "", label: required ? "Chọn tenant" : "Tất cả tenant" },
              ...(value && !selected ? [{ id: value, label: `${selectedLabel || value} (đang chọn)` }] : []),
              ...tenants.items.map((tenant) => ({ id: tenant.id, label: `${tenant.name} · ${tenant.email}` })),
            ].map((option) => <button key={option.id} type="button" role="option" data-value={option.id} aria-selected={value === option.id} aria-pressed={value === option.id} tabIndex={value === option.id ? 0 : -1} disabled={disabled || firstLoading} onClick={() => { onChange(option.id); close(); }} className="flex h-10 w-full items-center rounded-lg border-0 bg-transparent px-3 text-left text-sm font-medium text-[#344c40] hover:bg-[#f0f7f2] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#217a58] aria-pressed:bg-[#eaf5ee] aria-pressed:text-[#176746]">
              <span className="truncate">{option.label}</span>
            </button>)}
          </div>
          {firstLoading && <div id={`${id}-loader`} role="status" className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-sm text-[#587267]"><LoaderCircle size={22} aria-hidden="true" className="motion-safe:animate-spin" /><span>Đang tải tenant…</span></div>}
          {!firstLoading && !tenants.items.length && <div id={`${id}-loader`} className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-white p-4 text-center text-sm text-[#587267]">
            {tenants.error ? <><p role="alert">{tenants.error}</p><Button type="button" variant="outline" size="sm" onClick={() => void tenants.loadMore()}>Thử lại tải tenant</Button></> : <p role="status">Không có tenant để chọn.</p>}
          </div>}
        </div>
        {tenants.items.length > 0 && (tenants.hasMore || tenants.error || tenants.loading) && <div className="flex min-h-12 items-center justify-center p-2">
          {tenants.loading ? <span role="status" className="inline-flex items-center gap-2 text-xs text-[#587267]"><LoaderCircle size={14} aria-hidden="true" className="motion-safe:animate-spin" />Đang tải tenant…</span> : <div className="text-center">{tenants.error && <p role="alert" className="mb-2 text-xs text-red-700">{tenants.error}</p>}<Button type="button" variant="ghost" size="sm" onClick={() => void tenants.loadMore()}>{tenants.error ? "Thử lại tải tenant" : "Tải thêm tenant"}</Button></div>}
        </div>}
      </div>
      {error && <p id={`${id}-error`} role="alert" className="text-sm text-red-700">{error}</p>}
    </div>
  );
}
