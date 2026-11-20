import { useRef } from "react";
import { ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";

interface StatusFilterProps<T extends string> {
  id?: string;
  value: T | null;
  label: string;
  options: readonly { value: T; label: string }[];
  onSelect: (value: T) => void;
}

export function StatusFilter<T extends string>({
  id,
  value,
  label,
  options,
  onSelect,
}: StatusFilterProps<T>) {
  const detailsRef = useRef<HTMLDetailsElement>(null);

  return (
    <details ref={detailsRef} className="relative">
      <Button
        asChild
        variant="outline"
        className="h-11 cursor-pointer rounded-xl border-[#e0e9e2] bg-white px-4 text-[#344c40] hover:bg-[#f0f7f2] focus-visible:ring-[#217a58]"
      >
        <summary
          id={id}
          aria-label="Trạng thái"
          className="list-none [&::-webkit-details-marker]:hidden"
        >
          {label}
          <ChevronDown size={15} aria-hidden="true" />
        </summary>
      </Button>
      <div className="absolute left-0 top-full z-20 mt-2 w-48 rounded-xl border border-[#e0e9e2] bg-white p-1.5 shadow-[0_16px_40px_rgba(23,60,50,0.16)]">
        {options.map((option) => (
          <button
            key={option.value}
            type="button"
            aria-pressed={value === option.value}
            onClick={() => {
              onSelect(option.value);
              if (detailsRef.current) detailsRef.current.open = false;
            }}
            className="flex min-h-10 w-full items-center rounded-lg px-3 py-2 text-left text-sm font-medium text-[#344c40] hover:bg-[#f0f7f2] focus-visible:outline-2 focus-visible:outline-[#217a58] aria-pressed:bg-[#eaf5ee] aria-pressed:text-[#176746]"
          >
            {option.label}
          </button>
        ))}
      </div>
    </details>
  );
}
