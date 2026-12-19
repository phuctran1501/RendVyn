/** Vỏ tạm cho trang chưa dựng, xóa khi trang thật hoàn thành. */
export function PagePlaceholder({ title }: { title: string }) {
  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-2 px-4 py-8 md:px-6">
      <h1 className="text-headline text-ink-strong">{title}</h1>
      <p className="text-muted">Trang đang được xây dựng.</p>
    </div>
  );
}
