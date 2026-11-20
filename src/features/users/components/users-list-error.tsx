import { Button } from "@/components/ui/button";
import type { UsersListErrorProps } from "../types";
export function UsersListError({ error, onRetry }: UsersListErrorProps) {
  return <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-800"><p>Không thể tải danh sách user. {error}</p><Button type="button" variant="outline" className="mt-3" onClick={onRetry}>Thử lại</Button></div>;
}
