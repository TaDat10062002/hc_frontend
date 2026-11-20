import { StatusFilter } from "@/components/status-filter";
import type { RegistrationStatus } from "../types";

interface Props {
  value: RegistrationStatus | null;
  onChange: (value: RegistrationStatus | null) => void;
}

const statusLabels = {
  PENDING: "Đang chờ",
  ACTIVE: "Đang hoạt động",
};

export function RegistrationStatusFilter({ value, onChange }: Props) {
  return (
    <StatusFilter
      value={value ?? ""}
      label={value ? `Trạng thái: ${statusLabels[value]}` : "Trạng thái"}
      options={(["", "PENDING", "ACTIVE"] as const).map((option) => ({
        value: option,
        label: option ? statusLabels[option] : "Mặc định",
      }))}
      onSelect={(next) => onChange(!next || value === next ? null : next)}
    />
  );
}
