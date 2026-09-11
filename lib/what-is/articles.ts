import { readFile } from "node:fs/promises";
import path from "node:path";

const ARTICLE_FILES = [
  "\uC624\uD508\uC18C\uC2A4\uC640_GitHub_\uD0C4\uC0DD_\uC131\uC7A5_\uC218\uC775\uAD6C\uC870.md",
];

export type WhatIsTableOfContentsItem = {
  id: string;
  level: 2 | 3;
  title: string;
};

export type WhatIsArticleSummary = {
  slug: string;
  title: string;
  description: string;
};

export async function getWhatIsArticleSummaries(): Promise<WhatIsArticleSummary[]> {
  const articles = await Promise.all(
    ARTICLE_FILES.map(async (fileName) => {
      const markdown = await readFile(
        path.join(process.cwd(), "content", "what-is", fileName),
        "utf8",
      );
      const title = getWhatIsArticleTitle(markdown);

      if (!title) {
        return null;
      }

      return {
        slug: getWhatIsArticleSlug(title),
        title,
        description: getWhatIsArticleDescription(markdown),
      };
    }),
  );

  return articles.filter(
    (article): article is WhatIsArticleSummary => article !== null,
  );
}

export async function getWhatIsArticle(slug: string) {
  const decodedSlug = decodeURIComponent(slug);

  for (const fileName of ARTICLE_FILES) {
    const markdown = await readFile(
      path.join(process.cwd(), "content", "what-is", fileName),
      "utf8",
    );
    const title = getWhatIsArticleTitle(markdown);

    if (title && getWhatIsArticleSlug(title) === decodedSlug) {
      return markdown;
    }
  }

  return null;
}

export async function getWhatIsArticleSlugs() {
  const articles = await getWhatIsArticleSummaries();

  return articles.map((article) => article.slug);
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

export function getWhatIsArticleTitle(markdown: string) {
  const title = markdown.match(/^#\s+(.+)$/m)?.[1];

  if (!title) {
    return null;
  }

  return title.trim();
}

function getWhatIsArticleDescription(markdown: string) {
  const [, ...sections] = markdown.split(/\n{2,}/);
  const description = sections.find(
    (section) => !section.startsWith("#") && !section.startsWith("-"),
  );

  return description?.replace(/\n/g, " ").trim() ?? "";
}

export function getWhatIsArticleSlug(title: string) {
  return title
    .trim()
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/^-+|-+$/g, "");
}
