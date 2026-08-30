import Image from "next/image";
import Link from "next/link";

import type { CommunityPost } from "@/lib/community/server-api";
import { communityPostHref } from "@/lib/community/post-url";

/** 홈 두 번째 섹션 — 이미지가 있는 최신 커뮤니티 게시글. */
export function TodayItIssueSection({ post }: { post: CommunityPost | null }) {

  return (
    <section
      aria-label="커뮤니티"
      className="overflow-hidden rounded-lg bg-[#F2F2F7]"
    >
      <h2 className="px-5 py-5 text-[17px] font-bold tracking-[-0.02em] text-[#191f28]">
        커뮤니티
      </h2>

      {post?.thumbnailUrl ? (
        <Link
          href={communityPostHref(post, "/webview/community")}
          className="group block no-underline"
        >
          <div className="relative mx-5 aspect-7/4 overflow-hidden rounded-[6px]">
            <Image
              src={post.thumbnailUrl}
              alt=""
              aria-hidden="true"
              fill
              priority
              sizes="100vw"
              className="object-cover"
            />
          </div>
          <p className="line-clamp-2 px-5 py-5 text-[16px] font-bold leading-[1.4] tracking-[-0.02em] text-[#191f28] transition-colors group-hover:text-[#3182f6]">
            {post.title}
          </p>
        </Link>
      ) : (
        <p className="px-5 pb-5 text-[14px] font-medium text-[#6b7684]">
          이미지가 있는 최신 게시글이 없습니다.
        </p>
      )}
    </section>
  );
}
