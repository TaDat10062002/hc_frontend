import { Button } from "@/components/ui/button";

export function WelcomePage({ area }: { area: string }) {
  return (
    <main className="flex min-h-screen items-center justify-center px-6 py-16">
      <section className="w-full max-w-lg rounded-xl border border-input bg-background p-8 shadow-sm">
        <p className="text-sm font-medium text-neutral-500">Helpcenter</p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight">{area}</h1>
        <p className="mt-4 leading-7 text-neutral-600">
          Ứng dụng đang được chuẩn bị. Các chức năng quản trị sẽ được bổ sung
          trong những giai đoạn tiếp theo.
        </p>
        <Button asChild variant="outline" className="mt-6">
          <a href="https://ui.shadcn.com/docs" target="_blank" rel="noreferrer">
            Tài liệu giao diện
          </a>
        </Button>
      </section>
    </main>
  );
}
