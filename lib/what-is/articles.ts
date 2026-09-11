import type { WhatIsArticleData } from "@/lib/what-is/types";

const API_BASE_URL = process.env.API_BASE_URL ?? "http://127.0.0.1:8080";

export type WhatIsTableOfContentsItem = {
  id: string;
  level: 2 | 3;
  title: string;
};
export type WhatIsArticleSummary = {
  slug: string;
  title: string;
  description: string;
  updatedAt: string;
};

export async function getWhatIsArticleSummaries(): Promise<WhatIsArticleSummary[]> {
  const response = await fetch(`${API_BASE_URL}/api/what-is/articles`, { cache: "no-store" });
  if (!response.ok) throw new Error("게시글 목록을 불러오지 못했습니다.");
  const articles: WhatIsArticleData[] = await response.json();
  return articles.map((article) => ({
    slug: article.slug, title: article.title, description: article.metaDescription,
    updatedAt: article.updatedAt,
  }));
}

export async function getWhatIsArticle(slug: string): Promise<WhatIsArticleData | null> {
  let decodedSlug: string;
  try {
    decodedSlug = decodeURIComponent(slug);
  } catch {
    return null;
  }
  if (!/^[\p{L}\p{N}-]+$/u.test(decodedSlug)) return null;
  const response = await fetch(`${API_BASE_URL}/api/what-is/articles/${encodeURIComponent(decodedSlug)}`, { cache: "no-store" });
  if (response.status === 404) return null;
  if (!response.ok) throw new Error("게시글을 불러오지 못했습니다.");
  return response.json();
}

export function getWhatIsTableOfContents(markdown: string): WhatIsTableOfContentsItem[] {
  return Array.from(markdown.matchAll(/^(#{2,3})\s+(.+)$/gm)).map(
    ([, marker, title], index) => ({
      id: `what-is-heading-${index + 1}`,
      level: marker.length as 2 | 3,
      title,
    }),
  );
}
