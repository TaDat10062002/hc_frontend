import { StatusFilter } from "@/components/status-filter";
import type { TenantStatusFilter as StatusFilterValue } from "../types";

interface Props {
  value: StatusFilterValue;
  onChange: (value: StatusFilterValue) => void;
}

const statusLabels = {
  ACTIVE: "Đang hoạt động",
  INACTIVE: "Ngừng hoạt động",
  DELETED: "Đã xóa",
};

export function TenantStatusFilter({ value, onChange }: Props) {
  return (
    <StatusFilter
      value={value ?? ""}
      label={value ? `Trạng thái: ${statusLabels[value]}` : "Trạng thái"}
      options={(["", "ACTIVE", "INACTIVE", "DELETED"] as const).map(
        (option) => ({
          value: option,
          label: option ? statusLabels[option] : "Mặc định",
        }),
      )}
      onSelect={(next) => onChange(!next || value === next ? null : next)}
    />
  );
}
