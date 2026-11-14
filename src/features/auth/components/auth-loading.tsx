import { LifeBuoy } from "lucide-react";

export function AuthLoading() {
  return (
    <div className="grid min-h-screen min-h-dvh place-items-center bg-[#f6f8f6] px-6 py-8">
      <div className="flex w-full max-w-sm flex-col items-center text-center">
        <div className="relative mb-8 grid size-24 place-items-center" aria-hidden="true">
          <span className="absolute inset-0 rounded-full border border-[#d8eade]" />
          <span className="motion-safe:animate-spin motion-safe:[animation-duration:1.2s] absolute inset-0 rounded-full border-2 border-transparent border-t-[#217a58]" />
          <span className="grid size-16 place-items-center rounded-2xl border border-[#d8eade] bg-white text-[#217a58] shadow-[0_4px_16px_#217a580d]">
            <LifeBuoy size={30} strokeWidth={1.75} />
          </span>
        </div>

        <p className="mb-3 text-sm font-semibold tracking-wide text-[#217a58]">
          helpcenter
        </p>
        <div role="status" aria-live="polite" aria-atomic="true">
          <h1 className="text-xl font-semibold leading-snug tracking-tight text-[#173e34] sm:text-2xl">
            Đang chuẩn bị không gian làm việc
          </h1>
          <p className="mt-3 text-sm leading-6 text-[#60786b]">
            Vui lòng chờ trong giây lát.
          </p>
        </div>
      </div>
    </div>
  );
}
