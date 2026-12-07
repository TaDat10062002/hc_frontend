import { toastApiError } from "@/shared/errors/toast-api-error";
import { ModalErrorToaster } from "@/shared/errors/modal-error-toaster";
import { useLayoutEffect, useRef, useState } from "react";
import { CircleHelp } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { UserActionDialogProps } from "../types";

export function UserActionDialog({
  target: { user },
  onClose,
  onConfirm,
}: UserActionDialogProps) {
  const [busy, setBusy] = useState(false);
  const pending = useRef(false);
  const dialogRef = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    const dialog = dialogRef.current;
    dialog?.showModal();
    return () => {
      dialog?.close();
      opener?.focus();
    };
  }, []);
  const title = user.status === "ACTIVE"
          ? "Ngừng hoạt động user"
          : "Kích hoạt user";
  async function submit() {
    if (pending.current) return;
    pending.current = true;
    setBusy(true);
    try {
      await onConfirm();
    } catch (cause: unknown) {
      toastApiError(cause);
    } finally {
      pending.current = false;
      setBusy(false);
    }
  }
  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="user-status-title"
      aria-describedby="user-status-description"
      aria-busy={busy}
      className="m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl border-0 bg-white p-6 text-[#173c32] shadow-2xl backdrop:bg-[#102b21]/50"
      onCancel={(event) => {
        event.preventDefault();
        if (!busy) onClose();
      }}
    >
      <ModalErrorToaster />
      <span className="grid size-11 place-items-center rounded-xl bg-[#e4f2e8] text-[#217a58]">
        <CircleHelp size={20} aria-hidden="true" />
      </span>
      <h2 id="user-status-title" className="mt-4 text-xl font-bold">Xác nhận {title.toLowerCase()}?</h2>
      <p id="user-status-description" className="mt-2 break-words text-sm leading-6 text-[#587267]">
        Bạn có muốn {title.toLowerCase()} {user.name} · {user.email}?
      </p>
      <div className="mt-6 flex flex-wrap justify-end gap-3">
        <Button
          autoFocus
          type="button"
          variant="outline"
          disabled={busy}
          className="h-11 rounded-xl px-5"
          onClick={onClose}
        >
          Hủy
        </Button>
        <Button type="button" disabled={busy} className="h-11 rounded-xl bg-[#217a58] px-5 text-white hover:bg-[#19694b]" onClick={() => void submit()}>
          {busy ? "Đang xử lý…" : user.status === "ACTIVE" ? "Ngừng hoạt động" : "Kích hoạt"}
        </Button>
      </div>
    </dialog>
  );
}
