export type WhatIsTopic = {
  id: number;
  topic: string;
  status: "PENDING" | "GENERATING" | "PUBLISHED" | "FAILED";
  title: string | null;
  slug: string | null;
  errorMessage: string | null;
  createdAt: string;
};
export type WhatIsArticleData = WhatIsTopic & {
  title: string;
  slug: string;
  articleMarkdown: string;
  metaTitle: string;
  metaDescription: string;
  primaryKeywords: string[];
  faqs: {
    question: string;
    answer: string;
    citations: { title: string; url: string }[];
  }[];
  sources: { title: string; url: string }[];
  publishedAt: string;
  updatedAt: string;
};
