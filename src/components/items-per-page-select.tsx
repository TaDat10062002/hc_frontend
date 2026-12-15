const ITEMS_PER_PAGE_OPTIONS = [5, 25, 50, 100] as const;

interface ItemsPerPageSelectProps {
  value: number;
  disabled?: boolean;
  onChange: (value: number) => void;
}

export function ItemsPerPageSelect({ value, disabled, onChange }: ItemsPerPageSelectProps) {
  return (
    <label className="flex items-center gap-2 text-sm text-[#587267]">
      Số dòng mỗi trang
      <select
        value={value}
        disabled={disabled}
        onChange={(event) => onChange(Number(event.target.value))}
        className="h-9 cursor-pointer rounded-lg border border-[#dce9df] bg-white px-2 text-sm text-[#344c40] focus-visible:outline-2 focus-visible:outline-[#217a58] disabled:cursor-not-allowed disabled:opacity-40"
      >
        {ITEMS_PER_PAGE_OPTIONS.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </label>
  );
}
