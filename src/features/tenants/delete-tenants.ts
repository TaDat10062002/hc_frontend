import { getErrorMessage } from "@/shared/errors";
import { tenantsService } from "./services/tenants.service";
import type { Tenant } from "./types";

export interface DeleteTenantFailure {
  id: string;
  slug: string;
  reason: string;
}

export async function deleteTenantsSequentially(targets: Tenant[]) {
  const failed: DeleteTenantFailure[] = [];
  for (const item of targets) {
    try {
      await tenantsService.delete(item.id);
    } catch (cause: unknown) {
      failed.push({ id: item.id, slug: item.slug, reason: getErrorMessage(cause) });
    }
  }
  return { succeeded: targets.length - failed.length, failed };
}
