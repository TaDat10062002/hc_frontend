import { useId } from "react";
import { Toaster } from "sonner";

export function ModalErrorToaster() {
  const id = useId();
  return (
    <span data-modal-error-toaster={id}>
      <Toaster id={id} richColors position="top-right" />
    </span>
  );
}
