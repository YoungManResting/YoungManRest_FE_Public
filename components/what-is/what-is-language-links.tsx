import { WHAT_IS_LOCALES, whatIsHref, type WhatIsAlternate, type WhatIsLocale } from "@/lib/what-is/locales";
import { WHAT_IS_COPY } from "@/lib/what-is/copy";

export function WhatIsLanguageLinks({ locale, alternates }: {
  locale: WhatIsLocale;
  alternates: Pick<WhatIsAlternate, "locale">[] | WhatIsAlternate[];
}) {
  return (
    <nav aria-label={WHAT_IS_COPY[locale].language} className="flex flex-wrap justify-center gap-x-4 gap-y-2 py-5 text-sm">
      {alternates.map(alternate => (
        // A document navigation also updates the root html language and localized shell.
        <a key={alternate.locale} href={whatIsHref(alternate.locale, "slug" in alternate ? alternate.slug as string : undefined)}
          hrefLang={WHAT_IS_LOCALES[alternate.locale].tag} lang={WHAT_IS_LOCALES[alternate.locale].tag}
          aria-current={alternate.locale === locale ? "page" : undefined}
          className={alternate.locale === locale ? "font-bold text-[#1d1d1f]" : "text-[#2574c7] hover:underline"}>
          {WHAT_IS_LOCALES[alternate.locale].name}
        </a>
      ))}
    </nav>
  );
}
