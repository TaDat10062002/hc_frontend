import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { userError } from "../user-utils";
import type { UserActionDialogProps } from "../types";
import { UserDialog } from "./user-dialog";

export function UserActionDialog({
  target: { user },
  onClose,
  onConfirm,
}: UserActionDialogProps) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const pending = useRef(false);
  const errorRef = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    if (error) errorRef.current?.focus();
  }, [error]);
  const title = user.status === "ACTIVE"
          ? "Ngừng hoạt động user"
          : "Kích hoạt user";
  async function submit() {
    if (pending.current) return;
    pending.current = true;
    setBusy(true);
    setError("");
    try {
      await onConfirm();
    } catch (cause: unknown) {
      setError(userError(cause));
    } finally {
      pending.current = false;
      setBusy(false);
    }
  }
  return (
    <UserDialog title={title} busy={busy} onClose={onClose}>
      <p className="break-words text-sm">
        {user.name} · {user.email}
      </p>
      <p className="mt-3 text-sm text-[#587267]">
        Trạng thái chỉ thay đổi khi backend xác nhận thành công.
      </p>
      {error && (
        <p
          ref={errorRef}
          tabIndex={-1}
          role="alert"
          className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-800"
        >
          {error}
        </p>
      )}
      <div className="mt-6 flex flex-wrap justify-end gap-2">
        <Button
          autoFocus
          type="button"
          variant="outline"
          disabled={busy}
          onClick={onClose}
        >
          Hủy
        </Button>
        <Button type="button" disabled={busy} onClick={() => void submit()}>
          {busy ? "Đang xử lý…" : "Xác nhận"}
        </Button>
      </div>
    </UserDialog>
  );
}
