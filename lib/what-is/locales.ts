export const WHAT_IS_LOCALES = {
  ko: { tag: "ko", og: "ko_KR", name: "한국어" },
  en: { tag: "en", og: "en_US", name: "English" },
  de: { tag: "de", og: "de_DE", name: "Deutsch" },
  ja: { tag: "ja", og: "ja_JP", name: "日本語" },
  fr: { tag: "fr", og: "fr_FR", name: "Français" },
  es: { tag: "es", og: "es_ES", name: "Español" },
  nl: { tag: "nl", og: "nl_NL", name: "Nederlands" },
  "pt-br": { tag: "pt-BR", og: "pt_BR", name: "Português (Brasil)" },
  it: { tag: "it", og: "it_IT", name: "Italiano" },
  pl: { tag: "pl", og: "pl_PL", name: "Polski" },
  "zh-tw": { tag: "zh-TW", og: "zh_TW", name: "繁體中文" },
} as const;

export type WhatIsLocale = keyof typeof WHAT_IS_LOCALES;
export function isWhatIsLocale(value: string): value is WhatIsLocale {
  return Object.hasOwn(WHAT_IS_LOCALES, value);
}
export function isTranslatedLocale(value: string): value is Exclude<WhatIsLocale, "ko"> {
  return value !== "ko" && isWhatIsLocale(value);
}
export function whatIsHref(locale: WhatIsLocale, slug?: string) {
  const root = locale === "ko" ? "/what-is" : `/what-is/${locale}`;
  return slug ? `${root}/${encodeURIComponent(slug)}` : root;
}

export type WhatIsAlternate = { locale: WhatIsLocale; languageTag: string; slug: string };
