import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { tenantsService } from "@/features/tenants/services/tenants.service";
import { packagesService } from "@/features/packages/services/packages.service";
import { getErrorCode } from "@/shared/errors/get-error-code";
import { getErrorMessage } from "@/shared/errors/messages-by-code";
import type { RegistrationPackage } from "../types";

interface Option {
  id: string;
  label: string;
  package?: RegistrationPackage;
}

interface Props {
  kind: "tenant" | "package";
  label: string;
  value: string;
  selectedLabel?: string;
  onChange: (
    id: string,
    label: string,
    selectedPackage?: RegistrationPackage,
  ) => void;
  disabled?: boolean;
  required?: boolean;
  error?: string;
  id: string;
}

export function ReferenceSelect({
  kind,
  label,
  value,
  selectedLabel,
  onChange,
  disabled,
  required,
  error,
  id,
}: Props) {
  const [retryCount, setRetryCount] = useState(0);
  const [result, setResult] = useState<{
    options: Option[];
    error: string | null;
    loaded: boolean;
  }>({ options: [], error: null, loaded: false });

  useEffect(() => {
    const controller = new AbortController();
    let cancelled = false;
    async function load() {
      try {
        const options =
          kind === "tenant"
            ? (
                await tenantsService.list(
                  { page: 1, items_per_page: 100, status: "ACTIVE" },
                  controller.signal,
                )
              ).items.map((item) => ({
                id: item.id,
                label: `${item.name} · ${item.email}`,
              }))
            : (
                await packagesService.list(
                  { page: 1, items_per_page: 100, status: "ACTIVE" },
                  controller.signal,
                )
              ).items.map((item) => ({
                id: item.id,
                label: `${item.code} · ${item.name}`,
                package: item,
              }));
        if (!cancelled) setResult({ options, error: null, loaded: true });
      } catch (cause: unknown) {
        if (!cancelled)
          setResult({
            options: [],
            error: getErrorMessage(getErrorCode(cause)),
            loaded: true,
          });
      }
    }
    void load();
    return () => {
      cancelled = true;
      // controller.abort();
    };
  }, [kind, retryCount]);

  const selected = result.options.find((option) => option.id === value);
  const options =
    value && !selected
      ? [{ id: value, label: selectedLabel ?? value }, ...result.options]
      : result.options;

  return (
    <div className="min-w-0 space-y-2">
      <label
        htmlFor={id}
        className="block text-sm font-semibold text-[#29493c]"
      >
        {label}
        {required && <span className="text-[#b42318]"> *</span>}
      </label>
      <select
        id={id}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
        value={value}
        disabled={disabled || !result.loaded || Boolean(result.error)}
        onChange={(event) => {
          const option = options.find((item) => item.id === event.target.value);
          onChange(event.target.value, option?.label ?? "", option?.package);
        }}
        className="h-11 w-full rounded-xl border border-[#dfe9e2] bg-white px-3 text-sm text-[#173c32] focus-visible:outline-2 focus-visible:outline-[#217a58] disabled:opacity-60"
      >
        <option value="">
          {result.loaded ? `Chọn ${label.toLowerCase()}` : "Đang tải..."}
        </option>
        {options.map((option) => (
          <option
            key={option.id}
            value={option.id}
            disabled={Boolean(value && option.id === value && !selected)}
          >
            {option.label}
          </option>
        ))}
      </select>
      {error && (
        <p id={`${id}-error`} role="alert" className="text-xs text-[#b42318]">
          {error}
        </p>
      )}
      {result.error && (
        <div role="alert" className="text-xs text-[#b42318]">
          <p>{result.error}</p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="mt-2"
            onClick={() => setRetryCount((value) => value + 1)}
          >
            Thử lại
          </Button>
        </div>
      )}
      {result.loaded && !result.error && result.options.length === 0 && (
        <p className="text-xs text-[#587267]">Không có dữ liệu để chọn.</p>
      )}
    </div>
  );
}
