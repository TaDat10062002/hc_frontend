import { Button } from "@/components/ui/button";

export function TenantsListError({ error, onRetry }: { error: string | null; onRetry: () => void }) {
  if (!error) return null;
  return <div role="alert" className="mt-6 rounded-xl border border-[#f1cfca] bg-[#fff4f2] p-4 text-sm text-[#9c2419]">
    <p>Không thể tải danh sách tenant. {error}</p>
    <Button type="button" variant="outline" className="mt-3 rounded-xl" onClick={onRetry}>Thử lại</Button>
  </div>;
}
