"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";

import type { CommunityPost } from "@/lib/community/server-api";
import { communityPostHref } from "@/lib/community/post-url";

/** 커뮤니티에서 가장 최신인 실제 게시글을 강조한다. */
export function CommunityHero({
  post,
  communityPath = "/community",
  edgeToEdge = false,
}: {
  post: CommunityPost | null;
  communityPath?: string;
  /** 부모 컨테이너가 이미 좌우 여백을 제공하는 모바일 웹뷰에서 사용한다. */
  edgeToEdge?: boolean;
}) {
  const router = useRouter();
  if (!post) return null;

  const href = communityPostHref(post, communityPath);

  return (
    <section
      aria-label="최신 게시글"
      className={`relative w-full overflow-hidden ${edgeToEdge ? "pb-5" : ""}`}
    >
      <article
        role="link"
        tabIndex={0}
        onClick={() => router.push(href)}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            router.push(href);
          }
        }}
        className={`cursor-pointer grid items-start gap-8 max-sm:gap-5 ${
          post.thumbnailUrl
            ? "grid-cols-[minmax(0,1fr)_minmax(180px,0.72fr)] max-sm:grid-cols-1"
            : "grid-cols-1"
        }`}
      >
        <div className="min-w-0 max-sm:order-2">
          <h1 className="whitespace-pre-line text-[36px] font-bold leading-[1.2] tracking-[-0.035em] text-[#191f28]">
            {post.title}
          </h1>
        </div>

        {post.thumbnailUrl && (
          <div className="flex items-center justify-end max-sm:order-1 max-sm:block">
            <div className="relative aspect-7/4 w-full max-w-[280px] overflow-hidden rounded-xl max-sm:max-w-none">
              <Image
                src={post.thumbnailUrl}
                alt=""
                aria-hidden="true"
                fill
                priority
                sizes="(max-width: 639px) calc(100vw - 40px), 280px"
                className="object-cover"
              />
            </div>
          </div>
        )}
      </article>
    </section>
  );
}
