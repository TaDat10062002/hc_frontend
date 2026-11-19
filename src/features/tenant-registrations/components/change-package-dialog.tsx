import { useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import type { TenantRegistration } from "../types";

interface Props {
  registration: TenantRegistration;
  submitting: boolean;
  onConfirm: () => void;
  onClose: () => void;
}

export function ChangePackageDialog({ registration, submitting, onConfirm, onClose }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const label = registration.package.code === "HC_PRO" ? "Down to Free" : "Up to Pro";
  useEffect(() => { ref.current?.showModal(); }, []);
  return (
    <dialog ref={ref} onClose={onClose} aria-labelledby="change-package-title" aria-describedby="change-package-description"
      className="m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl border-0 bg-white p-6 text-[#173c32] shadow-2xl backdrop:bg-[#102b21]/50">
      <h2 id="change-package-title" className="text-lg font-semibold">Xác nhận {label}</h2>
      <p id="change-package-description" className="mt-3 text-sm leading-6 text-[#587267]">
        Bạn có muốn chuyển gói cho tenant <strong className="break-all">{registration.tenantEmail}</strong>? Quyền sử dụng sẽ được cập nhật theo gói mới.
      </p>
      <div className="mt-6 flex justify-end gap-2">
        <Button type="button" size="sm" variant="outline" autoFocus onClick={() => ref.current?.close()}>Hủy</Button>
        <Button type="button" size="sm" onClick={onConfirm} aria-busy={submitting} className="bg-[#217a58] text-white hover:bg-[#176746]">
          {submitting ? "Đang chuyển gói..." : label}
        </Button>
      </div>
    </dialog>
  );
}
