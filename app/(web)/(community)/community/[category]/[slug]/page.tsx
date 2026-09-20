import { ChevronDown, ChevronRight, Link as LinkIcon } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { AiSummary } from "@/components/community/ai-summary";
import { CommunityComments } from "@/components/community/community-comments";
import { CommunityPostContent } from "@/components/community/community-post-content";
import { CommunityPostViewTracker } from "@/components/community/community-post-view-tracker";
import { formatCommunityPostDate } from "@/lib/community/date";
import { communityPostHref, parseCommunityPostSlug } from "@/lib/community/post-url";
import { communityPostDescription } from "@/lib/community/seo";
import {
  getCommunityComments,
  getCommunityPost,
  getCommunityPosts,
} from "@/lib/community/server-api";
import { getSessionUser } from "@/lib/session";
import { SITE_ORIGIN } from "@/lib/site";

const IT_ISSUE_AUTHOR_GITHUB_URL = "https://github.com/jihyukboin";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ category: string; slug: string }>;
}): Promise<Metadata> {
  const { category, slug } = await params;
  const categoryPath = decodeURIComponent(category);
  const { postId } = parseCommunityPostSlug(slug);
  const post = postId ? await getCommunityPost(postId) : null;
  if (!post || post.boardSlug !== categoryPath) notFound();

  const title = post.title;
  const description = communityPostDescription(post);
  const canonical = communityPostHref(post, "/community");

  return {
    title: `${title} - 쉬었음.com`,
    description,
    keywords: post.primaryKeywords ?? undefined,
    alternates: { canonical },
    openGraph: {
      type: "article",
      title,
      description,
      url: canonical,
      images: post.thumbnailUrl ? [post.thumbnailUrl] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: post.thumbnailUrl ? [post.thumbnailUrl] : undefined,
    },
  };
}

export default async function CommunityDetailPage({
  params,
}: {
  params: Promise<{ category: string; slug: string }>;
}) {
  const { category, slug } = await params;
  const categoryPath = decodeURIComponent(category);
  const { postId } = parseCommunityPostSlug(slug);
  const [post, relatedPosts, comments, currentUser] = await Promise.all([
    postId ? getCommunityPost(postId) : null,
    getCommunityPosts(categoryPath).then((posts) =>
      posts.filter((candidate) => candidate.id !== postId).slice(0, 3),
    ),
    postId ? getCommunityComments(postId) : [],
    getSessionUser(),
  ]);
  if (!post || post.boardSlug !== categoryPath) notFound();

  const title = post.title;
  const categoryLabel = post.boardName;
  const authorName = post.anonymous ? "익명" : post.authorNickname;
  const uploadedAt = formatCommunityPostDate(post.createdAt);
  const keywords = post.primaryKeywords ?? [];
  const faqs = post.faqs ?? [];
  const canonicalUrl = `${SITE_ORIGIN}${communityPostHref(post, "/community")}`;
  const structuredData = {
        "@context": "https://schema.org",
        "@graph": [
          {
            "@type": "DiscussionForumPosting",
            headline: post.title,
            datePublished: post.createdAt,
            author: {
              "@type": "Person",
              name: authorName,
              ...(post.boardSlug === "it" ? { url: IT_ISSUE_AUTHOR_GITHUB_URL } : {}),
            },
            commentCount: post.commentCount,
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
      };

  return (
    <article className="min-h-full overflow-x-hidden bg-white text-[#333d4b]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }}
      />
      <CommunityPostViewTracker postId={post.id} />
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
        {post.thumbnailUrl && (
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
          {post.sourceUrl && (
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
        {post.aiSummary && (
          <div className="mt-5">
            <AiSummary>{post.aiSummary}</AiSummary>
          </div>
        )}
      </header>

      <CommunityPostContent content={post.content} />

      <CommunityComments
        currentUserId={currentUser?.userId ?? null}
        initialComments={comments}
        postId={post.id}
      />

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
