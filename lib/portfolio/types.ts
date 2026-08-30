export type PortfolioNode = {
  attrs?: Record<string, unknown>;
  content?: PortfolioNode[];
  marks?: Array<{ attrs?: Record<string, unknown>; type: string }>;
  text?: string;
  type: string;
};

export type PortfolioDocument = {
  content: PortfolioNode[];
  type: "doc";
};

export type Portfolio = {
  content: PortfolioDocument;
  nickname: string;
  published: boolean;
  title: string;
  updatedAt: string | null;
  userId: number;
};

export function createPortfolioTemplate(): PortfolioDocument {
  return {
    type: "doc",
    content: [
      { type: "paragraph", content: [{ type: "text", text: "나를 소개하는 한 문장을 작성해 보세요." }] },
      { type: "horizontalRule" },
      { type: "heading", attrs: { level: 2 }, content: [{ type: "text", text: "프로젝트" }] },
      { type: "paragraph", content: [{ type: "text", text: "프로젝트의 문제, 내가 맡은 역할, 그리고 결과를 기록해 보세요." }] },
      { type: "heading", attrs: { level: 2 }, content: [{ type: "text", text: "기술" }] },
      { type: "bulletList", content: [{ type: "listItem", content: [{ type: "paragraph", content: [{ type: "text", text: "기술과 경험을 추가하세요." }] }] }] },
    ],
  };
}
