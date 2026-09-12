import "server-only";
import { cache } from "react";
import type { WhatIsArticleData } from "@/lib/what-is/types";
import type { WhatIsArticleSummary } from "@/lib/what-is/articles";
import { isTranslatedLocale, type WhatIsAlternate, type WhatIsLocale } from "@/lib/what-is/locales";

const origin = process.env.API_BASE_URL ?? "http://127.0.0.1:8080";

async function read<T>(path: string): Promise<T | null> {
  const response = await fetch(`${origin}${path}`, { cache: "no-store" });
  if (response.status === 404) return null;
  if (!response.ok) throw new Error("What Is API request failed.");
  return response.json();
}

export const getWhatIsPublicLocales = cache(async (): Promise<WhatIsLocale[]> => {
  const locales = await read<string[]>("/api/what-is/locales");
  return ["ko", ...(locales ?? []).filter(isTranslatedLocale)];
});

export const getWhatIsAlternates = cache(async (slug: string) =>
  (await read<WhatIsAlternate[]>(`/api/what-is/articles/${encodeURIComponent(slug)}/alternates`)) ?? []);

export const getLocalizedWhatIsArticles = cache(async (locale: WhatIsLocale): Promise<WhatIsArticleSummary[]> => {
  const articles = await read<Pick<WhatIsArticleData, "slug" | "title" | "metaDescription" | "updatedAt">[]>(
    `/api/what-is/locales/${locale}/articles`);
  return (articles ?? []).map(a => ({ slug: a.slug, title: a.title, description: a.metaDescription, updatedAt: a.updatedAt }));
});

export const getLocalizedWhatIsArticle = cache(async (locale: WhatIsLocale, slug: string) => {
  // Next.js already decodes route params. Reject path separators instead of decoding a second time.
  if (!/^[\p{L}\p{N}\p{M}-]+$/u.test(slug)) return null;
  return read<WhatIsArticleData & { alternates: WhatIsAlternate[] }>(
    `/api/what-is/locales/${locale}/articles/${encodeURIComponent(slug)}`);
});
