import { ChevronDown } from "lucide-react";

import type { VibeCoachFaqItem } from "@/lib/vibe-coach/faqs";

/** 전달받은 문항으로 FAQ 아코디언과 FAQPage 구조화 데이터를 렌더한다. */
export function VibeCoachFaq({
  faqs,
  className = "px-6 py-24 sm:py-32",
  titleClassName = "text-[36px] font-medium leading-[1.18] tracking-[-0.055em] text-[#1d1d1f]",
}: {
  faqs: readonly VibeCoachFaqItem[];
  className?: string;
  titleClassName?: string;
}) {
  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map(({ question, answer }) => ({
      "@type": "Question",
      name: question,
      acceptedAnswer: {
        "@type": "Answer",
        text: answer,
      },
    })),
  };

  return (
    <section className={className} aria-labelledby="vibe-coach-faq-title">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      <div className="mx-auto w-full max-w-[1120px]">
        <h2 id="vibe-coach-faq-title" className={titleClassName}>
          자주 묻는 질문(FAQ)
        </h2>

        <div className="mt-12">
          {faqs.map(({ answer, question }) => (
            <details key={question} className="group">
              <summary className="m-0 flex cursor-pointer list-none items-center justify-between gap-3 break-keep px-0.5 py-4 text-[15px] font-semibold leading-normal text-[#26313f] transition-colors hover:text-[#3182f6] group-open:text-[#3182f6] [&::-webkit-details-marker]:hidden md:py-[18px] md:text-base">
                <span>{question}</span>
                <ChevronDown
                  aria-hidden="true"
                  className="size-5 shrink-0 text-[#adb5bd] transition-[transform,color] duration-200 group-open:rotate-180 group-open:text-[#3182f6]"
                />
              </summary>
              <p className="max-w-[860px] px-0.5 pb-[18px] text-sm font-medium leading-[1.7] text-[#4e5968] md:text-[15px]">
                {answer}
              </p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
