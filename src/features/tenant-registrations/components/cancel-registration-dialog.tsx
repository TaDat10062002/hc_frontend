import { useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import type { TenantRegistration } from "../types";

interface Props {
  registration: TenantRegistration;
  submitting: boolean;
  error: string | null;
  onConfirm: () => void;
  onClose: () => void;
}

export function CancelRegistrationDialog({ registration, submitting, error, onConfirm, onClose }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => { ref.current?.showModal(); }, []);
  return (
    <dialog ref={ref} onClose={onClose} onCancel={(event) => { if (submitting) event.preventDefault(); }} aria-labelledby="cancel-registration-title" aria-describedby="cancel-registration-description"
      className="m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl border-0 bg-white p-6 text-[#173c32] shadow-2xl backdrop:bg-[#102b21]/50">
      <h2 id="cancel-registration-title" className="text-lg font-semibold">Xác nhận hủy đăng ký</h2>
      <p id="cancel-registration-description" className="mt-3 text-sm leading-6 text-[#587267]">Bạn muốn hủy đăng ký gói của <strong className="break-all">{registration.tenantEmail}</strong>?</p>
      {error && <p role="alert" className="mt-3 text-sm text-[#b42318]">{error}</p>}
      <div className="mt-6 flex justify-end gap-2">
        <Button type="button" size="sm" variant="outline" autoFocus disabled={submitting} onClick={() => ref.current?.close()}>Quay lại</Button>
        <Button type="button" size="sm" disabled={submitting} aria-busy={submitting} onClick={onConfirm} className="bg-[#b42318] text-white hover:bg-[#912018]">{submitting ? "Đang hủy..." : "Hủy đăng ký"}</Button>
      </div>
    </dialog>
  );
}
