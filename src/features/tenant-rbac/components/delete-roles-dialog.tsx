import { Button } from "@/components/ui/button";
import { ModalErrorToaster } from "@/shared/errors/modal-error-toaster";
import type { DeleteRolesDialogProps } from "../types";

export function DeleteRolesDialog({ dialogRef, roles, deleting, onConfirm, onClose }: DeleteRolesDialogProps) {
  return (
    <dialog ref={dialogRef} aria-labelledby="delete-roles-title" className="m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl border-0 bg-white p-6 text-[#173c32] shadow-2xl backdrop:bg-[#102b21]/50" onCancel={(event) => { if (deleting) event.preventDefault(); }} onClose={onClose}>
      <ModalErrorToaster />
      <h2 id="delete-roles-title" className="text-xl font-bold">Xóa role đã chọn?</h2>
      <p className="mt-2 text-sm leading-6 text-[#587267]">Bạn sắp xóa {roles.length} role. Nếu một role đang được user sử dụng thì không role nào bị xóa.</p>
      <div className="mt-4 max-h-32 overflow-y-auto rounded-xl bg-[#f7f9f7] px-4 py-3 text-sm text-[#344c40]">
        {roles.map((role) => <p key={role.id} className="py-1"><strong>{role.code}</strong> · {role.name}</p>)}
      </div>
      <div className="mt-6 flex justify-end gap-3">
        <Button type="button" variant="outline" disabled={deleting} className="h-11 rounded-xl px-5" onClick={() => dialogRef.current?.close()} autoFocus>Hủy</Button>
        <Button type="button" disabled={deleting || !roles.length} className="h-11 rounded-xl bg-[#b42318] px-5 text-white hover:bg-[#912018]" onClick={onConfirm}>{deleting ? "Đang xóa..." : `Xóa ${roles.length} role`}</Button>
      </div>
    </dialog>
  );
}
