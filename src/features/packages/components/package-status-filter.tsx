import { StatusFilter } from "@/components/status-filter";
import type { PackageStatusFilter } from "../types";

interface Props {
  value: PackageStatusFilter;
  onChange: (value: PackageStatusFilter) => void;
}

const statusLabels = { ACTIVE: "ACTIVE", INACTIVE: "INACTIVE" };

export function PackageStatusFilter({ value, onChange }: Props) {
  return (
    <StatusFilter
      value={value ?? ""}
      label={
        value ? `Trạng thái: ${statusLabels[value]}` : "Trạng thái"
      }
      options={(["", "ACTIVE", "INACTIVE"] as const).map((option) => ({
        value: option,
        label: option ? statusLabels[option] : "Mặc định",
      }))}
      onSelect={(next) => onChange(!next || value === next ? null : next)}
    />
  );
}
