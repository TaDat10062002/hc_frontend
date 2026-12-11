import { ModalErrorToaster } from "@/shared/errors/modal-error-toaster";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { TenantRegistration, UpgradeRegistrationPayload } from "../types";

interface Props {
  registration: TenantRegistration;
  submitting: boolean;
  onConfirm: (payload?: UpgradeRegistrationPayload) => void;
  onClose: () => void;
}

export function ChangePackageDialog({
  registration,
  submitting,
  onConfirm,
  onClose,
}: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const upgrading = registration.package.code === "HC_FREE";
  const [startedAt, setStartedAt] = useState("");
  const [endedAt, setEndedAt] = useState("");
  const [error, setError] = useState("");
  const label =
    registration.package.code === "HC_PRO" ? "Down to Free" : "Up to Pro";
  useEffect(() => {
    ref.current?.showModal();
  }, []);

  function confirm(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;
    if (!upgrading) {
      onConfirm();
      return;
    }
    // Gắn giờ lúc bấm xác nhận vào cả hai ngày được chọn.
    const time = new Date().toTimeString().slice(0, 8);
    const start = new Date(`${startedAt}T${time}`);
    const end = new Date(`${endedAt}T${time}`);
    if (
      !startedAt ||
      !endedAt ||
      !Number.isFinite(start.getTime()) ||
      !Number.isFinite(end.getTime()) ||
      start >= end
    ) {
      setError(
        "Vui lòng chọn đủ hai ngày hợp lệ. Ngày kết thúc phải sau ngày bắt đầu.",
      );
      return;
    }
    setError("");
    onConfirm({ started_at: start.toISOString(), ended_at: end.toISOString() });
  }

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      aria-labelledby="change-package-title"
      aria-describedby="change-package-description"
      onCancel={(event) => {
        if (submitting) event.preventDefault();
      }}
      className="m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-md overflow-y-auto rounded-2xl border-0 bg-white p-6 text-[#173c32] shadow-2xl backdrop:bg-[#102b21]/50"
    >
      <ModalErrorToaster />
      <form noValidate onSubmit={confirm}>
        <h2 id="change-package-title" className="text-lg font-semibold">
          Xác nhận {label}
        </h2>
        <p
          id="change-package-description"
          className="mt-3 text-sm leading-6 text-[#587267]"
        >
          Bạn có muốn chuyển gói cho tenant{" "}
          <strong className="break-all">{registration.tenantEmail}</strong>?
          Quyền sử dụng sẽ được cập nhật theo gói mới.
        </p>
        {upgrading && (
          <div className="mt-4 space-y-4">
            <div>
              <label
                htmlFor="upgrade-started-at"
                className="mb-1 block text-sm font-semibold"
              >
                Ngày bắt đầu
              </label>
              <Input
                id="upgrade-started-at"
                name="started_at"
                type="date"
                required
                value={startedAt}
                disabled={submitting}
                onChange={(event) => {
                  setStartedAt(event.target.value);
                  setError("");
                }}
                aria-invalid={Boolean(error)}
                aria-describedby={
                  error ? "upgrade-period-error" : "upgrade-period-hint"
                }
              />
            </div>
            <div>
              <label
                htmlFor="upgrade-ended-at"
                className="mb-1 block text-sm font-semibold"
              >
                Ngày kết thúc
              </label>
              <Input
                id="upgrade-ended-at"
                name="ended_at"
                type="date"
                required
                value={endedAt}
                disabled={submitting}
                onChange={(event) => {
                  setEndedAt(event.target.value);
                  setError("");
                }}
                aria-invalid={Boolean(error)}
                aria-describedby={
                  error ? "upgrade-period-error" : "upgrade-period-hint"
                }
              />
            </div>
            <p
              id="upgrade-period-hint"
              className="text-xs leading-5 text-[#587267]"
            >
              Chọn thời hạn sử dụng gói Pro. Giờ được lấy tại lúc bạn xác nhận,
              theo múi giờ trên thiết bị.
            </p>
            {error && (
              <p
                id="upgrade-period-error"
                role="alert"
                className="rounded-xl border border-[#f1cfca] bg-[#fff4f2] p-3 text-sm text-[#9c2419]"
              >
                {error}
              </p>
            )}
          </div>
        )}
        <div className="mt-6 flex justify-end gap-2">
          <Button
            type="button"
            size="sm"
            variant="outline"
            autoFocus
            disabled={submitting}
            onClick={() => ref.current?.close()}
          >
            Hủy
          </Button>
          <Button
            type="submit"
            size="sm"
            disabled={submitting}
            aria-busy={submitting}
            className="bg-[#217a58] text-white hover:bg-[#176746]"
          >
            {submitting ? "Đang chuyển gói..." : label}
          </Button>
        </div>
      </form>
    </dialog>
  );
}
