import { Sparkles } from "lucide-react";

export function AiSummary({ children }: { children: React.ReactNode }) {
  return (
    <div className="rounded-xl bg-[#f2f4f6] px-6 py-5 text-[#4e5968]">
      <p className="flex items-center gap-1.5 font-semibold text-[#333d4b]">
        <Sparkles aria-hidden="true" className="size-4 text-[#3182f6]" />
        요약
      </p>
      <p className="mt-2">{children}</p>
    </div>
  );
}
