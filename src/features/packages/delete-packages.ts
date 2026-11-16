import { getPackageErrorMessage } from "./package-error";
import { packagesService } from "./services/packages.service";
import type { PackageSummary } from "./types";

export interface DeleteFailure {
  id: string;
  code: string;
  reason: string;
}

export async function deletePackagesSequentially(targets: PackageSummary[]) {
  const failed: DeleteFailure[] = [];
  for (const item of targets) {
    try {
      await packagesService.delete(item.id);
    } catch (cause: unknown) {
      failed.push({
        id: item.id,
        code: item.code,
        reason: getPackageErrorMessage(cause),
      });
    }
  }
  return { succeeded: targets.length - failed.length, failed };
}
