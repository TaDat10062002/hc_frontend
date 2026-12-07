import { toastApiError } from "@/shared/errors/toast-api-error";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import type { BulkUsersActionDialogProps } from "../types";
import { UserDialog } from "./user-dialog";

export function BulkUsersActionDialog({ action, users, onClose, onConfirm }: BulkUsersActionDialogProps) {
  const restoring = action === "restore";
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const pending = useRef(false);
  const errorRef = useRef<HTMLParagraphElement>(null);
  useEffect(() => { if (error) errorRef.current?.focus(); }, [error]);
  async function submit() {
    if (pending.current || !users.length || users.length > 100) return;
    pending.current = true; setBusy(true); setError("");
    try { await onConfirm(); }
    catch (cause: unknown) {
      if (cause instanceof Error && cause.message.startsWith("Số user")) setError(cause.message);
      else toastApiError(cause);
    }
    finally { pending.current = false; setBusy(false); }
  }
  return <UserDialog title={restoring ? "Khôi phục user đã chọn?" : "Xóa mềm user đã chọn?"} busy={busy} onClose={onClose}>
    <p className="text-sm text-[#587267]">{restoring ? `Bạn sắp khôi phục ${users.length} user về trạng thái Hoạt động. Hệ thống sẽ kiểm tra gói, hạn mức và ADMIN đang hoạt động.` : `Bạn sắp chuyển ${users.length} user sang trạng thái Đã xóa. Có thể chọn để khôi phục sau.`}</p>
    <p className="mt-2 text-sm text-[#587267]">Tối đa 100 user mỗi lần. Nếu có lỗi, toàn bộ danh sách sẽ giữ nguyên.</p>
    <ul className="mt-4 max-h-40 overflow-y-auto rounded-xl bg-[#f7f9f7] p-3 text-sm text-[#344c40]">{users.map((user) => <li key={user.id} className="break-words py-1"><strong>{user.name}</strong> · {user.email}</li>)}</ul>
    {error && <p ref={errorRef} tabIndex={-1} role="alert" className="mt-4 text-sm text-red-700">{error}</p>}
    <div className="mt-6 flex flex-wrap justify-end gap-2"><Button autoFocus type="button" variant="outline" disabled={busy} onClick={onClose}>Hủy</Button><Button type="button" className={restoring ? "bg-[#217a58] text-white hover:bg-[#19694b]" : "bg-[#b42318] text-white hover:bg-[#912018]"} disabled={busy || !users.length || users.length > 100} onClick={() => void submit()}>{busy ? "Đang xử lý…" : `${restoring ? "Khôi phục" : "Xóa mềm"} ${users.length} user`}</Button></div>
  </UserDialog>;
}
