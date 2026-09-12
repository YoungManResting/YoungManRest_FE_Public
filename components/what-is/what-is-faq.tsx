import { ChevronDown } from "lucide-react";
import { WHAT_IS_INDEX_COPY } from "@/lib/what-is/index-copy";
import type { WhatIsLocale } from "@/lib/what-is/locales";

/** What Is의 주제와 읽는 방법을 설명하는 FAQ. */
export function WhatIsFaq({ locale = "ko" }: { locale?: WhatIsLocale }) {
  const copy = WHAT_IS_INDEX_COPY[locale];
  return (
    <section className="px-6 py-24 sm:py-32" aria-labelledby="what-is-faq-heading">
      <div className="mx-auto w-full max-w-[860px]">
        <h2
          id="what-is-faq-heading"
          className="text-[36px] font-medium leading-[1.18] tracking-[-0.055em] text-[#1d1d1f]"
        >
          {copy.faqHeading}
        </h2>

        <div className="mt-12">
          {copy.faqs.map(({ answer, question }) => (
            <details key={question} className="group">
              <summary className="m-0 flex cursor-pointer list-none items-center justify-between gap-3 break-keep px-0.5 py-4 text-[15px] font-semibold leading-normal text-[#26313f] transition-colors hover:text-[#3182f6] group-open:text-[#3182f6] [&::-webkit-details-marker]:hidden md:py-[18px] md:text-base">
                <span>{question}</span>
                <ChevronDown
                  aria-hidden="true"
                  className="size-5 shrink-0 text-[#adb5bd] transition-[transform,color] duration-200 group-open:rotate-180 group-open:text-[#3182f6]"
                />
              </summary>
              <p className="px-0.5 pb-[18px] text-sm font-medium leading-[1.7] text-[#4e5968] md:text-[15px]">
                {answer}
              </p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
