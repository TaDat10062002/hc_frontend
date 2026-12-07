import { ModalErrorToaster } from "@/shared/errors/modal-error-toaster";
import {
  useEffect,
  useId,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
  type Ref,
} from "react";
import { CircleHelp } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ConfirmationOptions {
  title: string;
  description: string;
  confirmLabel: string;
}

export interface PackageConfirmationHandle {
  confirm: (options: ConfirmationOptions) => Promise<boolean>;
}

export function PackageConfirmationDialog({
  ref,
}: {
  ref: Ref<PackageConfirmationHandle>;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const resolveRef = useRef<((confirmed: boolean) => void) | null>(null);
  const [options, setOptions] = useState<ConfirmationOptions | null>(null);
  const id = useId();

  useImperativeHandle(ref, () => ({
    confirm: (nextOptions) => {
      if (resolveRef.current) return Promise.resolve(false);
      return new Promise<boolean>((resolve) => {
        resolveRef.current = resolve;
        setOptions(nextOptions);
      });
    },
  }), []);

  useLayoutEffect(() => {
    if (options) dialogRef.current?.showModal();
  }, [options]);

  useEffect(() => () => {
    resolveRef.current?.(false);
    resolveRef.current = null;
  }, []);

  function finish(confirmed: boolean) {
    const resolve = resolveRef.current;
    resolveRef.current = null;
    dialogRef.current?.close();
    setOptions(null);
    resolve?.(confirmed);
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={`${id}-title`}
      aria-describedby={`${id}-description`}
      className="m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl border-0 bg-white p-6 text-[#173c32] shadow-2xl backdrop:bg-[#102b21]/50"
      onCancel={(event) => {
        event.preventDefault();
        finish(false);
      }}
      onClose={() => {
        if (resolveRef.current) finish(false);
      }}
    >
      <ModalErrorToaster />
      <span className="grid size-11 place-items-center rounded-xl bg-[#e4f2e8] text-[#217a58]">
        <CircleHelp size={20} aria-hidden="true" />
      </span>
      <h2 id={`${id}-title`} className="mt-4 text-xl font-bold">
        {options?.title}
      </h2>
      <p id={`${id}-description`} className="mt-2 break-words text-sm leading-6 text-[#587267]">
        {options?.description}
      </p>
      <div className="mt-6 flex flex-wrap justify-end gap-3">
        <Button type="button" variant="outline" className="h-11 rounded-xl px-5" autoFocus onClick={() => finish(false)}>
          Hủy
        </Button>
        <Button type="button" className="h-11 rounded-xl bg-[#217a58] px-5 text-white hover:bg-[#19694b]" onClick={() => finish(true)}>
          {options?.confirmLabel}
        </Button>
      </div>
    </dialog>
  );
}
