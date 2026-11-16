import { Switch } from "@/components/ui/switch";
import { permissionModules } from "../permission-mock";

const allCodes = permissionModules.flatMap((module) =>
  module.permissions.map((permission) => permission.code),
);

interface PermissionMatrixProps {
  selectedCodes: string[];
  onChange: (codes: string[]) => void;
}

export function PermissionMatrix({
  selectedCodes,
  onChange,
}: PermissionMatrixProps) {
  const selected = new Set(selectedCodes);
  const allSelected = allCodes.every((code) => selected.has(code));

  function setModule(codes: string[], checked: boolean) {
    const next = new Set(selectedCodes);
    for (const code of codes) {
      if (checked) next.add(code);
      else next.delete(code);
    }
    onChange([...next]);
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
            Đã chọn {selectedCodes.length}/{allCodes.length} quyền trong{" "}
            {permissionModules.length} module
          </p>
        </div>
      </div>

      <div className="mt-5 flex items-center justify-between gap-4 rounded-xl bg-[#eaf5ee] px-4 py-2">
        <div>
          <p className="text-sm font-semibold text-[#173c32]">Tất cả module</p>
          <p className="text-xs text-[#587267]">Bật hoặc tắt toàn bộ quyền</p>
        </div>
        <Switch
          checked={allSelected}
          onCheckedChange={(checked) => onChange(checked ? allCodes : [])}
          aria-label="Chọn tất cả quyền của mọi module"
        />
      </div>

      <div className="mt-4 space-y-4 lg:max-h-[55dvh] lg:overflow-y-auto lg:pr-2">
        {permissionModules.map((module) => {
          const codes = module.permissions.map((permission) => permission.code);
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
    </section>
  );
}
