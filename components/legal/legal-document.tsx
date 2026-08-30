import Link from "next/link";
import { ChevronRight } from "lucide-react";

export type LegalSection = {
  id: string;
  title: string;
  articles: {
    id: string;
    heading: string;
    paragraphs: string[];
    items?: string[];
  }[];
};

type LegalDocumentProps = {
  title: string;
  summary: string;
  effectiveDate: string;
  sections: LegalSection[];
  related: {
    href: string;
    label: string;
  };
  supportHref?: string;
};

export function LegalDocument({
  title,
  summary,
  effectiveDate,
  sections,
  related,
  supportHref,
}: LegalDocumentProps) {
  return (
    <div className="min-h-dvh bg-white">
      <div className="webview-content mx-auto w-full max-w-[1080px] px-6 pb-24 pt-14 min-[840px]:px-8">
        <section>
          <h1 className="text-[32px] font-bold leading-[1.25] tracking-tight text-[#1a1f29] min-[640px]:text-[40px]">
            {title}
          </h1>
          <p className="mt-4 max-w-[640px] text-[16px] leading-[1.7] text-[rgba(3,24,50,0.55)]">
            {summary}
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-2 rounded-full bg-[#f1f5fd] px-4 py-2 text-[13px] font-semibold text-[#3182f6]">
              시행일 {effectiveDate}
            </span>
          </div>
        </section>

        <div className="mt-12 grid grid-cols-1 gap-12 min-[960px]:grid-cols-[220px_1fr] min-[960px]:gap-16">
          <aside className="min-[960px]:sticky min-[960px]:top-[80px] min-[960px]:h-fit">
            <p className="m-0 text-[12px] font-bold tracking-wide text-[rgba(3,24,50,0.4)]">
              목차
            </p>
            <nav aria-label="목차" className="mt-4">
              <ol className="m-0 flex list-none flex-col gap-1 p-0">
                {sections.map((section) => (
                  <li key={section.id}>
                    <a
                      href={`#${section.id}`}
                      className="block rounded-[10px] px-3 py-2 text-[13px] font-bold text-[#1a1f29] no-underline transition-colors hover:bg-[#f9fafb]"
                    >
                      {section.title}
                    </a>
                    <ol className="m-0 flex list-none flex-col p-0">
                      {section.articles.map((article) => (
                        <li key={article.id}>
                          <a
                            href={`#${article.id}`}
                            className="block rounded-[10px] px-3 py-1.5 pl-5 text-[13px] leading-[1.5] text-[rgba(3,24,50,0.5)] no-underline transition-colors hover:bg-[#f9fafb] hover:text-[rgba(3,24,50,0.8)]"
                          >
                            {article.heading}
                          </a>
                        </li>
                      ))}
                    </ol>
                  </li>
                ))}
              </ol>
            </nav>
          </aside>

          <div className="min-w-0">
            {sections.map((section) => (
              <section
                key={section.id}
                id={section.id}
                className="scroll-mt-[80px] border-t border-[#f1f3f5] pt-10 first:border-t-0 first:pt-0 [&+section]:mt-12"
              >
                <h2 className="m-0 text-[22px] font-bold tracking-tight text-[#1a1f29]">
                  {section.title}
                </h2>
                <div className="mt-6 flex flex-col gap-10">
                  {section.articles.map((article) => (
                    <article
                      key={article.id}
                      id={article.id}
                      className="scroll-mt-[80px]"
                    >
                      <h3 className="m-0 text-[16px] font-bold leading-[1.5] text-[#1a1f29]">
                        {article.heading}
                      </h3>
                      <div className="mt-3 space-y-3 text-[15px] leading-[1.8] text-[rgba(3,24,50,0.66)]">
                        {article.paragraphs.map((paragraph) => (
                          <p key={paragraph} className="m-0">
                            {paragraph}
                          </p>
                        ))}
                        {article.items ? (
                          <ul className="m-0 flex list-disc flex-col gap-2 pl-5">
                            {article.items.map((item) => (
                              <li key={item}>{item}</li>
                            ))}
                          </ul>
                        ) : null}
                      </div>
                    </article>
                  ))}
                </div>
              </section>
            ))}

            <section className="mt-14 rounded-[20px] bg-[#f8fafc] px-7 py-8">
              <h2 className="m-0 text-[16px] font-bold text-[#1a1f29]">안내</h2>
              <p className="m-0 mt-2 text-[14px] leading-[1.75] text-[rgba(3,24,50,0.6)]">
                해당 약관은 변경될 수 있습니다.
              </p>
              <div className="mt-6 border-t border-[#eceff3] pt-5">
                <div className="flex flex-wrap gap-x-5 gap-y-3">
                  <Link
                    href={related.href}
                    className="inline-flex items-center gap-1 text-[14px] font-semibold text-[rgba(3,24,50,0.6)] no-underline transition-colors hover:text-[#3182f6]"
                  >
                    {related.label}
                    <ChevronRight size={16} strokeWidth={2.4} aria-hidden="true" />
                  </Link>
                  {supportHref ? (
                    <Link
                      href={supportHref}
                      className="inline-flex items-center gap-1 text-[14px] font-semibold text-[rgba(3,24,50,0.6)] no-underline transition-colors hover:text-[#3182f6]"
                    >
                      문의하기
                      <ChevronRight size={16} strokeWidth={2.4} aria-hidden="true" />
                    </Link>
                  ) : null}
                </div>
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
