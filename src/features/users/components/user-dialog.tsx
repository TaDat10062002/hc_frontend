import { ModalErrorToaster } from "@/shared/errors/modal-error-toaster";
import { useId, useLayoutEffect, useRef } from "react";
import { UserRound, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { UserDialogProps } from "../types";

export function UserDialog({
  title,
  busy = false,
  onClose,
  children,
}: UserDialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();
  useLayoutEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    const dialog = ref.current;
    dialog?.showModal();
    dialog
      ?.querySelector<HTMLInputElement>(
        'input:not([type="hidden"]):not(:disabled)',
      )
      ?.focus();
    return () => {
      dialog?.close();
      opener?.focus();
    };
  }, []);
  return (
    <dialog
      ref={ref}
      aria-labelledby={id}
      aria-busy={busy}
      className="m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-2xl overflow-y-auto rounded-2xl border-0 bg-white p-5 text-[#173c32] shadow-2xl backdrop:bg-black/40 sm:p-6"
      onCancel={(event) => {
        event.preventDefault();
        if (!busy) onClose();
      }}
    >
      <ModalErrorToaster />
      <div className="-mx-5 -mt-5 mb-4 flex items-center justify-between gap-3 border-b border-[#e9f0eb] bg-[#f5f9f6] px-5 py-4 sm:-mx-6 sm:-mt-6 sm:px-6">
        <div className="flex items-center gap-3">
          <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-[#e4f2e8] text-[#217a58]">
            <UserRound size={18} aria-hidden="true" />
          </span>
          <h2 id={id} className="text-lg font-bold">
            {title}
          </h2>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          aria-label="Đóng dialog"
          disabled={busy}
          className="size-9 shrink-0 rounded-lg border-[#dde9df] bg-white p-0"
          onClick={onClose}
        >
          <X size={16} aria-hidden="true" />
        </Button>
      </div>
      <div className="[&_input]:h-10 [&_input]:rounded-lg [&_input]:border-[#dfe9e2] [&_input]:shadow-none [&_label]:text-xs [&_label]:font-semibold [&_button[type=submit]]:rounded-xl [&_button[type=submit]]:bg-[#217a58] [&_button[type=submit]]:text-white [&_button[type=submit]:hover]:bg-[#19694b]">
        {children}
      </div>
    </dialog>
  );
}
