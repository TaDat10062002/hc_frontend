import type { RefObject } from "react";
import { Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { PackageRow } from "../types";

interface DeletePackagesDialogProps {
  dialogRef: RefObject<HTMLDialogElement | null>;
  selectedPackages: PackageRow[];
  onConfirm: () => void;
}

export function DeletePackagesDialog({ dialogRef, selectedPackages, onConfirm }: DeletePackagesDialogProps) {
  function closeDialog() {
    dialogRef.current?.close();
  }

  function confirmDelete() {
    onConfirm();
    closeDialog();
  }

  return (
    <dialog
      ref={dialogRef}
      data-package-delete-dialog
      aria-labelledby="delete-packages-title"
      aria-describedby="delete-packages-description"
      className="m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl border-0 bg-white p-0 text-[#173c32] shadow-2xl backdrop:bg-[#102b21]/50"
    >
      <div className="flex items-start justify-between gap-4 px-6 pt-6">
        <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-[#fff0ee] text-[#b42318]">
          <Trash2 size={20} aria-hidden="true" />
        </span>
        <Button type="button" variant="outline" size="sm" aria-label="Đóng" className="size-10 shrink-0 rounded-lg border-[#e9e9e9] bg-white p-0" onClick={closeDialog}>
          <X size={16} aria-hidden="true" />
        </Button>
      </div>
      <div className="px-6 pt-4">
        <h2 id="delete-packages-title" className="text-xl font-bold">Xóa gói đã chọn?</h2>
        <p id="delete-packages-description" className="mt-2 text-sm leading-6 text-[#587267]">
          Bạn đang chọn {selectedPackages.length} gói. Thao tác này chỉ xóa dữ liệu mẫu trong phiên hiện tại.
        </p>
        <div className="mt-4 max-h-32 overflow-y-auto rounded-xl bg-[#f7f9f7] px-4 py-3 text-sm text-[#344c40]">
          {selectedPackages.map((item) => (
            <p key={item.code} className="py-1"><strong>{item.code}</strong> · {item.name}</p>
          ))}
        </div>
      </div>
      <div className="mt-6 flex justify-end gap-3 px-6 pb-6">
        <Button type="button" variant="outline" className="h-11 rounded-xl px-5" onClick={closeDialog} autoFocus>Hủy</Button>
        <Button type="button" disabled={selectedPackages.length === 0} className="h-11 rounded-xl bg-[#b42318] px-5 text-white hover:bg-[#912018]" onClick={confirmDelete}>
          Xóa {selectedPackages.length} gói
        </Button>
      </div>
    </dialog>
  );
}
