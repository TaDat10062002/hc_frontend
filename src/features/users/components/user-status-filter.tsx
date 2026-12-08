import { StatusFilter } from "@/components/status-filter";
import { statusLabels } from "../user-utils";
import type { UserFilters } from "../types";

interface UserStatusFilterProps {
  value: UserFilters["status"];
  onChange: (value: UserFilters["status"]) => void;
}

export function UserStatusFilter({ value, onChange }: UserStatusFilterProps) {
  return (
    <StatusFilter
      id="users-status"
      value={value}
      label={value ? `Trạng thái: ${statusLabels[value]}` : "Trạng thái"}
      options={(["", "ACTIVE", "INACTIVE", "RETAINED", "DELETED"] as const).map(
        (option) => ({
          value: option,
          label: option ? statusLabels[option] : "Mặc định",
        }),
      )}
      onSelect={onChange}
    />
  );
}
