import type { JSONContent } from "@tiptap/core";

import type { CommunityPostDetail } from "@/lib/community/server-api";

const META_DESCRIPTION_MAX_LENGTH = 160;

function textFromContent(node: JSONContent): string {
  return [
    typeof node.text === "string" ? node.text : "",
    ...(node.content?.map(textFromContent) ?? []),
  ]
    .filter(Boolean)
    .join(" ");
}

/** AI SEO 결과가 아직 없을 때도 본문의 실제 텍스트로 설명을 제공한다. */
export function communityPostDescription(post: CommunityPostDetail): string | undefined {
  const description = post.metaDescription?.trim() || textFromContent(post.content).replace(/\s+/g, " ").trim();
  if (!description) return undefined;

  return description.length > META_DESCRIPTION_MAX_LENGTH
    ? `${description.slice(0, META_DESCRIPTION_MAX_LENGTH - 1)}…`
    : description;
}
