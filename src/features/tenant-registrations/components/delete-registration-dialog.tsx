import { ModalErrorToaster } from "@/shared/errors/modal-error-toaster";
import type { RefObject } from "react";
import { Button } from "@/components/ui/button";
import type { TenantRegistration } from "../types";

interface Props {
  dialogRef: RefObject<HTMLDialogElement | null>;
  registrations: TenantRegistration[];
  deleting: boolean;
  onConfirm: () => void;
  onClose: () => void;
}

export function DeleteRegistrationDialog({
  dialogRef,
  registrations,
  deleting,
  onConfirm,
  onClose,
}: Props) {
  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="delete-registration-title"
      aria-describedby="delete-registration-description"
      className="m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl border-0 bg-white p-6 text-[#173c32] shadow-2xl backdrop:bg-[#102b21]/50"
      onCancel={(event) => {
        if (deleting) event.preventDefault();
      }}
      onClose={onClose}
    >
      <ModalErrorToaster />
      <h2 id="delete-registration-title" className="text-xl font-bold">
        Xóa cứng đăng ký đã chọn?
      </h2>
      <p
        id="delete-registration-description"
        className="mt-3 text-sm leading-6 text-[#587267]"
      >
        {registrations.length} đăng ký đang chờ sẽ bị xóa vĩnh viễn. Tenant và gói vẫn được giữ nguyên.
      </p>
      <div className="mt-4 max-h-32 overflow-y-auto rounded-xl bg-[#f7f9f7] px-4 py-3 text-sm text-[#344c40]">
        {registrations.map((item) => <p key={item.id} className="break-all py-1">{item.tenantEmail} · {item.package.code}</p>)}
      </div>
      <div className="mt-6 flex justify-end gap-2">
        <Button
          type="button"
          variant="outline"
          disabled={deleting}
          onClick={() => dialogRef.current?.close()}
          autoFocus
        >
          Hủy
        </Button>
        <Button
          type="button"
          disabled={deleting || registrations.length === 0}
          onClick={onConfirm}
          className="bg-[#b42318] text-white hover:bg-[#912018]"
        >
          {deleting ? "Đang xóa..." : `Xóa cứng ${registrations.length} đăng ký`}
        </Button>
      </div>
    </dialog>
  );
}
