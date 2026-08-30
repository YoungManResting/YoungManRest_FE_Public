import { ChevronDown, ChevronRight, Link as LinkIcon } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { AiSummary } from "@/components/community/ai-summary";
import { CommunityComments } from "@/components/community/community-comments";
import { CommunityPostContent } from "@/components/community/community-post-content";
import { CommunityPostViewTracker } from "@/components/community/community-post-view-tracker";
import { communityPostHref, parseCommunityPostSlug } from "@/lib/community/post-url";
import {
  getCommunityComments,
  getCommunityPost,
  getCommunityPosts,
} from "@/lib/community/server-api";
import { getSessionUser } from "@/lib/session";
import { SITE_ORIGIN } from "@/lib/site";

const CATEGORY_LABELS: Record<string, string> = {
  it: "IT이슈",
  team: "팀 찾기",
};

const POST_TITLES: Record<string, string> = {
  "오래-성장하는-개발자의-습관":
    "개발자가 번아웃 없이 오래 성장하기 위해 지키는 습관",
  "첫-이직에서-배운-것": "첫 개발자 이직에서 포트폴리오보다 중요했던 것",
  "사이드-프로젝트를-완성하는-규칙":
    "사이드 프로젝트를 출시까지 이끈 작은 규칙들",
  "꾸준히-공부하는-방법": "요즘 개발 공부를 꾸준히 이어가는 나만의 방법",
  "주니어-개발자-면접-질문":
    "주니어 개발자 면접에서 자주 받았던 질문을 정리했습니다",
  "팀원을-찾기-전에-정할-것": "함께 만들 사람을 찾을 때 먼저 정해야 하는 것들",
  "석-달간-운영한-후기": "알고리즘 스터디를 석 달 동안 운영하며 배운 점",
  "이번-주-개발-아티클": "이번 주에 읽어볼 만한 개발 아티클 다섯 편",
};

function titleFromSlug(slug: string) {
  return POST_TITLES[slug] ?? slug.replaceAll("-", " ");
}

function formatPostDate(createdAt: string) {
  return new Intl.DateTimeFormat("ko-KR", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "Asia/Seoul",
  }).format(new Date(createdAt));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ category: string; slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const { postId, title: postSlug } = parseCommunityPostSlug(slug);
  const post = postId ? await getCommunityPost(postId) : null;
  const title = post?.title ?? titleFromSlug(postSlug);
  const description = post?.metaDescription ?? undefined;
  const canonical = post ? communityPostHref(post, "/community") : undefined;

  return {
    title: `${title} - 쉬었음.com`,
    description,
    keywords: post?.primaryKeywords ?? undefined,
    alternates: canonical ? { canonical } : undefined,
    openGraph: description
      ? {
          type: "article",
          title,
          description,
          url: canonical,
          images: post?.thumbnailUrl ? [post.thumbnailUrl] : undefined,
        }
      : undefined,
    twitter: description
      ? {
          card: "summary_large_image",
          title,
          description,
          images: post?.thumbnailUrl ? [post.thumbnailUrl] : undefined,
        }
      : undefined,
  };
}

export default async function CommunityDetailPage({
  params,
}: {
  params: Promise<{ category: string; slug: string }>;
}) {
  const { category, slug } = await params;
  const categoryPath = decodeURIComponent(category);
  const { postId, title: postSlug } = parseCommunityPostSlug(slug);
  const categoryLabel =
    CATEGORY_LABELS[categoryPath] ?? categoryPath.replaceAll("-", " ");
  const [post, relatedPosts, comments, currentUser] = await Promise.all([
    postId ? getCommunityPost(postId) : null,
    getCommunityPosts(categoryPath).then((posts) =>
      posts.filter((candidate) => candidate.id !== postId).slice(0, 3),
    ),
    postId ? getCommunityComments(postId) : [],
    getSessionUser(),
  ]);
  const title = post?.title ?? titleFromSlug(postSlug);
  const authorName = post?.anonymous ? "익명" : (post?.authorNickname ?? "알 수 없음");
  const uploadedAt = post?.createdAt ? formatPostDate(post.createdAt) : "날짜 정보 없음";
  const keywords = post?.primaryKeywords ?? [];
  const faqs = post?.faqs ?? [];
  const canonicalUrl = post ? `${SITE_ORIGIN}${communityPostHref(post, "/community")}` : null;
  const structuredData = post && canonicalUrl
    ? {
        "@context": "https://schema.org",
        "@graph": [
          {
            "@type": "DiscussionForumPosting",
            headline: post.title,
            datePublished: post.createdAt,
            author: { "@type": "Person", name: authorName },
            keywords,
            url: canonicalUrl,
            ...(post.thumbnailUrl ? { image: post.thumbnailUrl } : {}),
          },
          ...(faqs.length > 0
            ? [{
                "@type": "FAQPage",
                mainEntity: faqs.map((faq) => ({
                  "@type": "Question",
                  name: faq.question,
                  acceptedAnswer: { "@type": "Answer", text: faq.answer },
                })),
              }]
            : []),
        ],
      }
    : null;

  return (
    <article className="min-h-full overflow-x-hidden bg-white text-[#333d4b]">
      {structuredData && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }}
        />
      )}
      <CommunityPostViewTracker postId={postId} />
      <nav aria-label="브레드크럼" className="mb-8">
        <ol className="flex flex-wrap items-center gap-1.5 text-sm font-semibold text-[#6b7684]">
          <li>
            <Link
              className="rounded-md transition-colors hover:text-[#3182f6]"
              href="/community"
            >
              커뮤니티
            </Link>
          </li>
          <li aria-hidden="true" className="text-[#adb5bd]">
            <ChevronRight className="size-4 stroke-[2.2]" />
          </li>
          <li>
            <Link
              className="rounded-md transition-colors hover:text-[#3182f6]"
              href={`/community/${categoryPath}`}
            >
              {categoryLabel}
            </Link>
          </li>
          <li aria-hidden="true" className="text-[#adb5bd]">
            <ChevronRight className="size-4 stroke-[2.2]" />
          </li>
          <li
            aria-current="page"
            className="min-w-0 max-w-full truncate text-[#333d4b]"
          >
            {title}
          </li>
        </ol>
      </nav>

      <header className="mb-11">
        {post?.thumbnailUrl && (
          <div className="relative mb-8 aspect-7/4 overflow-hidden rounded-xl">
            <Image
              alt=""
              className="object-cover"
              fill
              sizes="(max-width: 768px) 100vw, 768px"
              src={post.thumbnailUrl}
            />
          </div>
        )}

        <h1 className="text-[32px] font-bold leading-tight tracking-[-0.04em] text-[#191f28] md:text-5xl">
          {title}
        </h1>
        <div className="mt-5 flex flex-wrap gap-2 text-[13px] font-semibold">
          <span className="rounded-lg bg-[#f2f4f6] px-2.5 py-1 text-[#6b7684]">
            {authorName}
          </span>
          <span className="rounded-lg bg-[#f2f4f6] px-2.5 py-1 text-[#6b7684]">
            {uploadedAt}
          </span>
          {post?.sourceUrl && (
            <a
              className="inline-flex items-center gap-1 rounded-lg bg-[#f2f4f6] px-2.5 py-1 text-[#6b7684] transition-colors hover:bg-[#e5e8eb]"
              href={post.sourceUrl}
              rel="noreferrer"
              target="_blank"
            >
              출처
              <LinkIcon aria-hidden="true" className="size-3.5" />
            </a>
          )}
          {keywords.map((keyword) => (
            <span className="rounded-lg bg-[#f2f4f6] px-2.5 py-1 text-[#6b7684]" key={keyword}>
              {keyword}
            </span>
          ))}
        </div>
        {post?.aiSummary && (
          <div className="mt-5">
            <AiSummary>{post.aiSummary}</AiSummary>
          </div>
        )}
      </header>

      {post?.content && <CommunityPostContent content={post.content} />}

      {postId && (
        <CommunityComments
          currentUserId={currentUser?.userId ?? null}
          initialComments={comments}
          postId={postId}
        />
      )}

      {relatedPosts.length > 0 && (
        <section
          aria-labelledby="related-posts-title"
          className="mt-12 border-t border-[#eef0f3] pt-8"
        >
          <h2
            className="text-xl font-bold leading-[1.35] text-[#333d4b]"
            id="related-posts-title"
          >
            다른 게시글
          </h2>
          <ul className="mt-7 space-y-8">
            {relatedPosts.map((relatedPost) => (
              <li key={relatedPost.id}>
                <Link
                  className="flex min-w-0 gap-4 text-[#333d4b] transition-colors hover:text-[#3182f6]"
                  href={communityPostHref(relatedPost, "/community")}
                >
                  <span className="min-w-0 flex-1">
                    <span className="block line-clamp-2 text-lg font-bold leading-[1.45]">
                      {relatedPost.title}
                    </span>
                  </span>
                  {relatedPost.thumbnailUrl && (
                    <Image
                      alt=""
                      aria-hidden="true"
                      className="h-[90px] w-[130px] shrink-0 rounded-xl bg-[#f2f4f6] object-cover"
                      height={90}
                      src={relatedPost.thumbnailUrl}
                      width={130}
                    />
                  )}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {faqs.length > 0 && (
        <section aria-labelledby="faq-title" className="mt-10 bg-white">
          <h2
            className="text-xl font-bold leading-[1.35] text-[#111827]"
            id="faq-title"
          >
            자주 묻는 질문
          </h2>
          <div className="mt-4">
            {faqs.map((faq) => (
              <details className="group" key={faq.question}>
                <summary className="m-0 flex cursor-pointer list-none items-center justify-between gap-3 break-keep px-0.5 py-4 text-[15px] font-semibold leading-normal text-[#26313f] transition-colors hover:text-[#3182f6] group-open:text-[#3182f6] [&::-webkit-details-marker]:hidden md:py-[18px] md:text-base">
                  <span>{faq.question}</span>
                  <ChevronDown
                    aria-hidden="true"
                    className="size-5 shrink-0 text-[#adb5bd] transition-[transform,color] duration-200 group-open:rotate-180 group-open:text-[#3182f6]"
                  />
                </summary>
                <p className="px-0.5 pb-[18px] text-sm font-medium leading-[1.7] text-[#4e5968] md:text-[15px]">
                  {faq.answer}
                </p>
              </details>
            ))}
          </div>
        </section>
      )}
    </article>
  );
}
