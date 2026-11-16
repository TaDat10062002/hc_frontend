import type { PackageFormFields, PackagePayload } from "./types";

export function toPackagePayload(values: PackageFormFields): PackagePayload {
  return {
    code: values.code.trim(),
    name: values.name.trim(),
    description: values.description.trim() || undefined,
    maxUsers: values.maxUsers,
    permissionCodes: [...new Set(values.permissionCodes)],
  };
}
