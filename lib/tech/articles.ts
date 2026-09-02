import { readFile } from "node:fs/promises";
import path from "node:path";

const ARTICLE_FILES = [
  "\uC624\uD508\uC18C\uC2A4\uC640_GitHub_\uD0C4\uC0DD_\uC131\uC7A5_\uC218\uC775\uAD6C\uC870.md",
];

export type TechTableOfContentsItem = {
  id: string;
  level: 2 | 3;
  title: string;
};

export async function getTechArticle(slug: string) {
  const decodedSlug = decodeURIComponent(slug);

  for (const fileName of ARTICLE_FILES) {
    const markdown = await readFile(
      path.join(process.cwd(), "content", "tech", fileName),
      "utf8",
    );
    const title = getTechArticleTitle(markdown);

    if (title && getTechArticleSlug(title) === decodedSlug) {
      return markdown;
    }
  }

  return null;
}

export async function getTechArticleSlugs() {
  const slugs = await Promise.all(
    ARTICLE_FILES.map(async (fileName) => {
      const markdown = await readFile(
        path.join(process.cwd(), "content", "tech", fileName),
        "utf8",
      );
      const title = getTechArticleTitle(markdown);

      return title ? getTechArticleSlug(title) : null;
    }),
  );

  return slugs.filter((slug): slug is string => slug !== null);
}

export function getTechTableOfContents(markdown: string): TechTableOfContentsItem[] {
  return Array.from(markdown.matchAll(/^(#{2,3})\s+(.+)$/gm)).map(
    ([, marker, title], index) => ({
      id: `tech-heading-${index + 1}`,
      level: marker.length as 2 | 3,
      title,
    }),
  );
}

export function getTechArticleTitle(markdown: string) {
  const title = markdown.match(/^#\s+(.+)$/m)?.[1];

  if (!title) {
    return null;
  }

  return title.trim();
}

export function getTechArticleSlug(title: string) {
  return title
    .trim()
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/^-+|-+$/g, "");
}
