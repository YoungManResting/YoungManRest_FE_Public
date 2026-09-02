export function StudyContentHeader({ title }: { title: string }) {
  return (
    <header className="mb-8 flex min-h-[41px] items-center">
      <h1 className="!text-[34px] font-bold leading-[1.2] tracking-[-0.03em] text-[var(--color-code-heading)]">
        {title}
      </h1>
    </header>
  );
}
