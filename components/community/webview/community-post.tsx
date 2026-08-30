import { ChevronDown, ChevronRight, Link as LinkIcon } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { AiSummary } from "@/components/community/ai-summary";
import { CommunityComments } from "@/components/community/community-comments";
import { CommunityPostContent } from "@/components/community/community-post-content";
import { communityPostHref } from "@/lib/community/post-url";
import type {
  CommunityComment,
  CommunityPost,
  CommunityPostDetail,
} from "@/lib/community/server-api";

function formatPostDate(createdAt: string) {
  return new Intl.DateTimeFormat("ko-KR", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "Asia/Seoul",
  }).format(new Date(createdAt));
}

/** 모바일 WebView에서 실제 게시글 상세 데이터를 표시한다. */
export function CommunityPost({
  categoryLabel,
  categoryPath,
  post,
  title,
  relatedPosts,
  comments,
  currentUserId,
}: {
  categoryLabel: string;
  categoryPath: string;
  post: CommunityPostDetail | null;
  title: string;
  relatedPosts: CommunityPost[];
  comments: CommunityComment[];
  currentUserId: number | null;
}) {
  const authorName = post?.anonymous ? "익명" : (post?.authorNickname ?? "알 수 없음");
  const uploadedAt = post?.createdAt ? formatPostDate(post.createdAt) : "날짜 정보 없음";
  const keywords = post?.primaryKeywords ?? [];
  const faqs = post?.faqs ?? [];

  return (
    <article className="webview-content mx-auto w-full max-w-[740px] flex-1 px-5 pb-24 pt-5 text-[#333d4b]">
      <nav aria-label="브레드크럼" className="mb-8">
        <ol className="flex flex-wrap items-center gap-1.5 text-sm font-semibold text-[#6b7684]">
          <li><Link className="rounded-md transition-colors hover:text-[#3182f6]" href="/webview/community">커뮤니티</Link></li>
          <li aria-hidden="true" className="text-[#adb5bd]"><ChevronRight className="size-4 stroke-[2.2]" /></li>
          <li><Link className="rounded-md transition-colors hover:text-[#3182f6]" href={`/webview/community/${categoryPath}`}>{categoryLabel}</Link></li>
          <li aria-hidden="true" className="text-[#adb5bd]"><ChevronRight className="size-4 stroke-[2.2]" /></li>
          <li aria-current="page" className="min-w-0 max-w-full truncate text-[#333d4b]">{title}</li>
        </ol>
      </nav>

      <header className="mb-11">
        {post?.thumbnailUrl && (
          <div className="relative mb-8 aspect-7/4 overflow-hidden rounded-xl">
            <Image alt="" className="object-cover" fill sizes="(max-width: 768px) 100vw, 740px" src={post.thumbnailUrl} />
          </div>
        )}
        <h1 className="text-[32px] font-bold leading-tight tracking-[-0.04em] text-[#191f28] md:text-5xl">{title}</h1>
        <div className="mt-5 flex flex-wrap gap-2 text-[13px] font-semibold">
          <span className="rounded-lg bg-[#f2f4f6] px-2.5 py-1 text-[#6b7684]">{authorName}</span>
          <span className="rounded-lg bg-[#f2f4f6] px-2.5 py-1 text-[#6b7684]">{uploadedAt}</span>
          {post?.sourceUrl && (
            <a className="inline-flex items-center gap-1 rounded-lg bg-[#f2f4f6] px-2.5 py-1 text-[#6b7684] transition-colors hover:bg-[#e5e8eb]" href={post.sourceUrl} rel="noreferrer" target="_blank">
              출처 <LinkIcon aria-hidden="true" className="size-3.5" />
            </a>
          )}
          {keywords.map((keyword) => <span className="rounded-lg bg-[#f2f4f6] px-2.5 py-1 text-[#6b7684]" key={keyword}>{keyword}</span>)}
        </div>
        {post?.aiSummary && <div className="mt-5"><AiSummary>{post.aiSummary}</AiSummary></div>}
      </header>

      {post?.content && <CommunityPostContent content={post.content} />}

      {post && <CommunityComments currentUserId={currentUserId} initialComments={comments} postId={post.id} />}

      {relatedPosts.length > 0 && (
        <section aria-labelledby="webview-related-posts-title" className="mt-12 border-t border-[#eef0f3] pt-8">
          <h2 className="text-xl font-bold leading-[1.35] text-[#333d4b]" id="webview-related-posts-title">다른 게시글</h2>
          <ul className="mt-7 space-y-8">
            {relatedPosts.map((relatedPost) => (
              <li key={relatedPost.id}>
                <Link className="flex min-w-0 gap-4 text-[#333d4b] transition-colors hover:text-[#3182f6]" href={communityPostHref(relatedPost, "/webview/community")}>
                  <span className="min-w-0 flex-1"><span className="block line-clamp-2 text-lg font-bold leading-[1.45]">{relatedPost.title}</span></span>
                  {relatedPost.thumbnailUrl && <Image alt="" aria-hidden="true" className="h-[90px] w-[130px] shrink-0 rounded-xl bg-[#f2f4f6] object-cover" height={90} src={relatedPost.thumbnailUrl} width={130} />}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {faqs.length > 0 && (
        <section aria-labelledby="webview-faq-title" className="mt-10 bg-white">
          <h2 className="text-xl font-bold leading-[1.35] text-[#111827]" id="webview-faq-title">자주 묻는 질문</h2>
          <div className="mt-4">
            {faqs.map((faq) => (
              <details className="group" key={faq.question}>
                <summary className="m-0 flex cursor-pointer list-none items-center justify-between gap-3 break-keep px-0.5 py-4 text-[15px] font-semibold leading-normal text-[#26313f] transition-colors hover:text-[#3182f6] group-open:text-[#3182f6] [&::-webkit-details-marker]:hidden md:py-[18px] md:text-base">
                  <span>{faq.question}</span><ChevronDown aria-hidden="true" className="size-5 shrink-0 text-[#adb5bd] transition-[transform,color] duration-200 group-open:rotate-180 group-open:text-[#3182f6]" />
                </summary>
                <p className="px-0.5 pb-[18px] text-sm font-medium leading-[1.7] text-[#4e5968] md:text-[15px]">{faq.answer}</p>
              </details>
            ))}
          </div>
        </section>
      )}
    </article>
  );
}
