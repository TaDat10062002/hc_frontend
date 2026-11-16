import { useRef } from "react";
import { ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { PackageStatusFilter } from "../types";

interface PackageStatusFilterProps {
  value: PackageStatusFilter;
  onChange: (value: PackageStatusFilter) => void;
}

export function PackageStatusFilter({ value, onChange }: PackageStatusFilterProps) {
  const detailsRef = useRef<HTMLDetailsElement>(null);

  function choose(next: Exclude<PackageStatusFilter, null>) {
    onChange(value === next ? null : next);
    if (detailsRef.current) detailsRef.current.open = false;
  }

  return (
    <details ref={detailsRef} className="relative">
      <Button
        asChild
        variant="outline"
        className="h-11 cursor-pointer rounded-xl border-[#e0e9e2] bg-white px-4 text-[#344c40] hover:bg-[#f0f7f2] focus-visible:ring-[#217a58]"
      >
        <summary className="list-none [&::-webkit-details-marker]:hidden">
          {value ? `Trạng thái: ${value}` : "Trạng thái"}
          <ChevronDown size={15} aria-hidden="true" />
        </summary>
      </Button>
      <div className="absolute left-0 top-full z-20 mt-2 w-44 rounded-xl border border-[#e0e9e2] bg-white p-1.5 shadow-[0_16px_40px_rgba(23,60,50,0.16)]">
        {(["ACTIVE", "INACTIVE"] as const).map((option) => (
          <button
            key={option}
            type="button"
            aria-pressed={value === option}
            className="flex h-10 w-full items-center rounded-lg px-3 text-left text-sm font-medium text-[#344c40] hover:bg-[#f0f7f2] focus-visible:outline-2 focus-visible:outline-[#217a58] aria-pressed:bg-[#eaf5ee] aria-pressed:text-[#176746]"
            onClick={() => choose(option)}
          >
            {option}
          </button>
        ))}
      </div>
    </details>
  );
}
