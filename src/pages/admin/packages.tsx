import { Package } from "lucide-react";

export function PackagesPage() {
  return (
    <>
      <p className="text-[10px] font-extrabold tracking-[1.8px] text-[#4e806c]">
        QUẢN TRỊ HỆ THỐNG
      </p>
      <h1 className="mt-3 text-3xl font-bold tracking-tight">Quản lý gói</h1>
      <div className="mt-7 rounded-2xl border border-[#e0ebe3] bg-white p-8">
        <div className="mb-4 grid size-12 place-items-center rounded-xl bg-[#edf7f0] text-[#29835f]">
          <Package size={22} aria-hidden="true" />
        </div>
        <h2 className="text-lg font-semibold">Quản lý gói</h2>
        <p className="mt-2 text-sm text-[#71887c]">
          Nội dung quản lý gói sẽ được cập nhật sau.
        </p>
      </div>
    </>
  );
}
