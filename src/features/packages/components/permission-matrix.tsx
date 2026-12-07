import { useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import {
  groupPermissionCatalog,
  togglePermissionCodes,
} from "../permission-catalog";
import type { CatalogItem } from "../types";

interface PermissionMatrixProps {
  catalog: CatalogItem[] | null;
  loading: boolean;
  error: string | null;
  onRetry: () => void;
  readOnly: boolean;
  selectedCodes: string[];
  onChange: (codes: string[]) => void;
}

export function PermissionMatrix({
  catalog,
  loading,
  error,
  onRetry,
  readOnly,
  selectedCodes,
  onChange,
}: PermissionMatrixProps) {
  const permissionModules = useMemo(
    () => groupPermissionCatalog(catalog ?? []),
    [catalog],
  );
  const allCodes = useMemo(
    () => [...new Set(catalog?.map((item) => item.code) ?? [])],
    [catalog],
  );
  const selected = new Set(selectedCodes);
  const allSelected =
    allCodes.length > 0 && allCodes.every((code) => selected.has(code));

  function setModule(codes: string[], checked: boolean) {
    onChange(togglePermissionCodes(selectedCodes, allCodes, codes, checked));
  }

  function setPermission(code: string, checked: boolean) {
    setModule([code], checked);
  }

  return (
    <section aria-labelledby="permission-matrix-title" className="min-w-0">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3
            id="permission-matrix-title"
            className="text-base font-bold text-[#173c32]"
          >
            Ma trận quyền
          </h3>
          <p className="mt-1 text-sm leading-5 text-[#587267]">
            Đã chọn {allCodes.filter((code) => selected.has(code)).length}/
            {allCodes.length} quyền trong {permissionModules.length} module
          </p>
        </div>
      </div>

      {loading && (
        <p role="status" className="mt-5 text-sm text-[#587267]">
          Đang tải danh mục quyền...
        </p>
      )}
      {error && (
        <div
          role="alert"
          className="mt-5 rounded-xl border border-[#f1cfca] bg-[#fff4f2] p-4 text-sm text-[#9c2419]"
        >
          <p>Không thể tải danh mục quyền. {error}</p>
          <Button
            type="button"
            variant="outline"
            className="mt-3"
            onClick={onRetry}
          >
            Thử lại
          </Button>
        </div>
      )}

      {catalog && (
        <>
          <div className="mt-5 flex items-center justify-between gap-4 rounded-xl bg-[#eaf5ee] px-4 py-2">
            <div>
              <p className="text-sm font-semibold text-[#173c32]">
                Tất cả module
              </p>
              <p className="text-xs text-[#587267]">
                Bật hoặc tắt toàn bộ quyền
              </p>
            </div>
            <Switch
              checked={allSelected}
              disabled={readOnly}
              onCheckedChange={(checked) => onChange(checked ? allCodes : [])}
              aria-label="Chọn tất cả quyền của mọi module"
            />
          </div>

          <div className="mt-4 space-y-4 lg:max-h-[55dvh] lg:overflow-y-auto lg:pr-2">
            {permissionModules.map((module) => {
              const codes = module.permissions.map(
                (permission) => permission.code,
              );
              const selectedCount = codes.filter((code) =>
                selected.has(code),
              ).length;
              const moduleSelected = selectedCount === codes.length;

              return (
                <section
                  key={module.code}
                  aria-labelledby={`module-${module.code}`}
                  className="rounded-xl border border-[#e3ece5] bg-white px-4 py-3"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <h4
                        id={`module-${module.code}`}
                        className="text-sm font-bold text-[#173c32]"
                      >
                        {module.name}
                      </h4>
                      <p className="mt-0.5 text-xs text-[#587267]">
                        {selectedCount}/{codes.length} quyền
                      </p>
                    </div>
                    <Switch
                      checked={moduleSelected}
                      disabled={readOnly}
                      onCheckedChange={(checked) => setModule(codes, checked)}
                      aria-label={`Chọn tất cả quyền của module ${module.name}`}
                    />
                  </div>
                  <div className="mt-2 grid gap-x-5 sm:grid-cols-2">
                    {module.permissions.map((permission) => (
                      <div
                        key={permission.code}
                        className="flex min-h-12 items-center justify-between gap-3 border-t border-[#f0f3f0] py-1"
                      >
                        <span className="min-w-0 text-sm leading-5 text-[#344c40]">
                          {permission.name}
                        </span>
                        <Switch
                          checked={selected.has(permission.code)}
                          disabled={readOnly}
                          onCheckedChange={(checked) =>
                            setPermission(permission.code, checked)
                          }
                          aria-label={`${module.name}: ${permission.name}`}
                        />
                      </div>
                    ))}
                  </div>
                </section>
              );
            })}
          </div>
        </>
      )}
    </section>
  );
}
