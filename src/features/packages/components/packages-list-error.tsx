import { Button } from "@/components/ui/button";

interface PackagesListErrorProps {
  error: string | null;
  onRetry: () => void;
}

export function PackagesListError({ error, onRetry }: PackagesListErrorProps) {
  if (!error) return null;

  return (
    <div
      role="alert"
      className="mt-6 rounded-xl border border-[#f1cfca] bg-[#fff4f2] p-4 text-sm text-[#9c2419]"
    >
      <p>Không thể tải danh sách gói. {error}</p>
      <Button
        type="button"
        variant="outline"
        className="mt-3"
        onClick={onRetry}
      >
        Thử lại
      </Button>
    </div>
  );
}
