import Image from "next/image";
import Link from "next/link";
import { Clock, Eye, MessageCircle, User } from "lucide-react";

import type { CommunityPost } from "@/lib/community/server-api";
import { communityPostHref } from "@/lib/community/post-url";

function formatPostDate(createdAt: string) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    timeZone: "Asia/Seoul",
  }).formatToParts(new Date(createdAt));
  const value = Object.fromEntries(parts.map((part) => [part.type, part.value]));

  return `${value.year}.${value.month}.${value.day}`;
}

function PostItem({ post, communityPath }: { post: CommunityPost; communityPath: string }) {
  return (
    <li>
      <Link
        href={communityPostHref(post, communityPath)}
        className={`group grid items-center gap-6 border-b border-[#eef0f3] py-3.5 no-underline sm:gap-10 ${
          post.thumbnailUrl ? "grid-cols-[minmax(0,1fr)_130px]" : "grid-cols-1"
        }`}
      >
        <div>
          <h3 className="line-clamp-3 text-[18px] font-semibold leading-[1.4] tracking-[-0.025em] text-[#191f28] transition-colors group-hover:text-[#3182f6]">
            {post.title}
          </h3>
          <footer className="mt-2 flex items-center gap-3 text-sm text-[#8b95a1]">
            <time className="flex items-center gap-1" dateTime={post.createdAt}>
              <Clock aria-hidden="true" size={14} />
              {formatPostDate(post.createdAt)}
            </time>
            <span className="flex items-center gap-1">
              <Eye aria-hidden="true" size={14} />
              {post.viewCount}
            </span>
            <span className="flex items-center gap-1">
              <MessageCircle aria-hidden="true" size={14} />
              {post.commentCount}
            </span>
            <span className="flex items-center gap-1">
              <User aria-hidden="true" size={14} />
              {post.authorNickname}
            </span>
          </footer>
        </div>
        {post.thumbnailUrl && (
          <Image
            src={post.thumbnailUrl}
            alt=""
            aria-hidden="true"
            width={130}
            height={76}
            className="h-[76px] w-[130px] shrink-0 rounded-xl bg-[#f2f4f6] object-cover"
          />
        )}
      </Link>
    </li>
  );
}

export function CommunityPostSections({
  categoryLabel,
  posts,
  popularPosts,
  communityPath = "/community",
  edgeToEdge = false,
}: {
  categoryLabel: string;
  posts: CommunityPost[];
  popularPosts: CommunityPost[];
  communityPath?: string;
  /** 부모 컨테이너가 이미 좌우 여백을 제공하는 모바일 웹뷰에서 사용한다. */
  edgeToEdge?: boolean;
}) {
  return (
    <div className="w-full pb-28">
      <section aria-labelledby="popular-posts-heading" className={edgeToEdge ? "" : "pt-16"}>
        <h2 id="popular-posts-heading" className="text-[32px] font-bold tracking-[-0.03em] text-[#191f28]">
          인기 게시글
        </h2>
        <ul className="mt-5 list-none p-0">
          {popularPosts.map((post) => (
            <PostItem key={post.id} post={post} communityPath={communityPath} />
          ))}
          {popularPosts.length === 0 && (
            <li className="py-7 text-sm font-medium text-[#8b95a1]">인기 게시글이 없습니다.</li>
          )}
        </ul>
      </section>

      <section aria-labelledby="category-posts-heading" className="pt-24">
        <h2 id="category-posts-heading" className="text-[32px] font-bold tracking-[-0.03em] text-[#191f28]">
          {categoryLabel} 게시글
        </h2>
        <ul className="mt-5 list-none p-0">
          {posts.map((post) => (
            <PostItem key={post.id} post={post} communityPath={communityPath} />
          ))}
          {posts.length === 0 && (
            <li className="py-7 text-sm font-medium text-[#8b95a1]">등록된 게시글이 없습니다.</li>
          )}
        </ul>
      </section>
    </div>
  );
}
