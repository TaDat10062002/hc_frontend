import * as React from "react";
import { cn } from "@/lib/utils";

type TabsProps<T extends string> = {
  id: string;
  label: string;
  value: T;
  items: { value: T; label: React.ReactNode }[];
  onValueChange: (value: T) => void;
  disabled?: boolean;
  children: React.ReactNode;
};

function Tabs<T extends string>({ id, label, value, items, onValueChange, disabled, children }: TabsProps<T>) {
  function onKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    const step = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
    if (!step || disabled) return;
    event.preventDefault();
    const index = items.findIndex((item) => item.value === value);
    const next = (index + step + items.length) % items.length;
    onValueChange(items[next].value);
    event.currentTarget.querySelectorAll<HTMLButtonElement>('[role="tab"]')[next]?.focus();
  }

  return (
    <div>
      <div role="tablist" aria-label={label} className="grid auto-cols-fr grid-flow-col gap-1 rounded-xl bg-[#eef4f0] p-1" onKeyDown={onKeyDown}>
        {items.map((item) => {
          const active = item.value === value;
          return (
            <button
              key={item.value}
              type="button"
              role="tab"
              id={`${id}-tab-${item.value}`}
              aria-selected={active}
              aria-controls={`${id}-panel`}
              tabIndex={active ? 0 : -1}
              disabled={disabled}
              className={cn(
                "rounded-lg px-3 py-2 text-sm font-semibold outline-none transition-colors focus-visible:ring-2 focus-visible:ring-[#217a58] disabled:cursor-not-allowed disabled:opacity-60",
                active ? "bg-white text-[#176746] shadow-sm" : "text-[#587267] hover:text-[#173c32]",
              )}
              onClick={() => { if (!active) onValueChange(item.value); }}
            >
              {item.label}
            </button>
          );
        })}
      </div>
      <div role="tabpanel" id={`${id}-panel`} aria-labelledby={`${id}-tab-${value}`} className="mt-4">
        {children}
      </div>
    </div>
  );
}

export { Tabs };
