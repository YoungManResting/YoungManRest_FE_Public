export function StudyContentHeader({ title }: { title: string }) {
  return (
    <header className="mb-5 flex min-h-[41px] items-center md:mb-8">
      <h1 className="text-balance !text-[26px] font-bold leading-[1.2] tracking-[-0.03em] text-[var(--color-code-heading)] md:!text-[34px]">
        {title}
      </h1>
    </header>
  );
}
