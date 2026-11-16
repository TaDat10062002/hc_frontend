import { Construction } from "lucide-react";

export function AdminPage() {
  return (
    <>
      <p className="text-[10px] font-extrabold tracking-[1.8px] text-[#4e806c]">
        QUẢN TRỊ HỆ THỐNG
      </p>
      <h1 className="mt-3 text-3xl font-bold tracking-tight">Trang quản trị</h1>
      <div className="mt-7 rounded-2xl border border-[#e0ebe3] bg-white p-8">
        <div className="mb-4 grid size-12 place-items-center rounded-xl bg-[#edf7f0] text-[#29835f]">
          <Construction size={22} aria-hidden="true" />
        </div>
        <p className="text-lg font-semibold">
          Tính năng đang được phát triển
        </p>
      </div>
    </>
  );
}
