import Image from "next/image";
import Link from "next/link";

type MockPost = {
  title: string;
  href: string;
};

const POPULAR_POSTS: MockPost[] = [
  {
    title: "개발자가 번아웃 없이 오래 성장하기 위해 지키는 습관",
    href: "/community/article/오래-성장하는-개발자의-습관",
  },
  {
    title: "첫 개발자 이직에서 포트폴리오보다 중요했던 것",
    href: "/community/article/첫-이직에서-배운-것",
  },
  {
    title: "사이드 프로젝트를 출시까지 이끈 작은 규칙들",
    href: "/community/find/사이드-프로젝트를-완성하는-규칙",
  },
];

const ALL_POSTS: MockPost[] = [
  {
    title: "요즘 개발 공부를 꾸준히 이어가는 나만의 방법",
    href: "/community/article/꾸준히-공부하는-방법",
  },
  {
    title: "주니어 개발자 면접에서 자주 받았던 질문을 정리했습니다",
    href: "/community/article/주니어-개발자-면접-질문",
  },
  {
    title: "함께 만들 사람을 찾을 때 먼저 정해야 하는 것들",
    href: "/community/find/팀원을-찾기-전에-정할-것",
  },
  {
    title: "알고리즘 스터디를 석 달 동안 운영하며 배운 점",
    href: "/community/article/석-달간-운영한-후기",
  },
  {
    title: "이번 주에 읽어볼 만한 개발 아티클 다섯 편",
    href: "/community/article/이번-주-개발-아티클",
  },
];

function PostItem({ post }: { post: MockPost }) {
  return (
    <li>
      <Link
        href={post.href}
        className="group grid min-h-40 grid-cols-[minmax(0,1fr)_130px] items-center gap-6 py-7 no-underline sm:gap-10"
      >
        <h3 className="text-[20px] font-semibold leading-[1.4] tracking-[-0.025em] text-[#191f28] transition-colors group-hover:text-[#3182f6]">
          {post.title}
        </h3>
        <Image
          src="/images/brand/rested-social-card.png"
          alt=""
          aria-hidden="true"
          width={130}
          height={90}
          className="h-[90px] w-[130px] shrink-0 rounded-xl bg-[#f2f4f6] object-contain p-5"
        />
      </Link>
    </li>
  );
}

export function CommunityPostSections({
  categoryLabel,
  categoryPath,
  communityPath = "/community",
  edgeToEdge = false,
}: {
  categoryLabel: string;
  categoryPath?: string;
  communityPath?: string;
  /** 부모 컨테이너가 이미 좌우 여백을 제공하는 모바일 웹뷰에서 사용한다. */
  edgeToEdge?: boolean;
}) {
  const popularPosts = POPULAR_POSTS.map((post) => ({
    ...post,
    href: `${communityPath}${post.href.replace("/community", "")}`,
  }));
  const categoryPosts: MockPost[] = categoryPath
    ? [
        {
          title: `${categoryLabel}에서 요즘 가장 많이 나누는 개발 이야기`,
          href: `${communityPath}/${categoryPath}/요즘-가장-많이-나누는-이야기`,
        },
        {
          title: `${categoryLabel}에 처음 참여하는 사람을 위한 안내`,
          href: `${communityPath}/${categoryPath}/처음-참여하는-사람을-위한-안내`,
        },
        {
          title: "함께 이야기해 보고 싶은 오늘의 고민",
          href: `${communityPath}/${categoryPath}/오늘의-고민`,
        },
        {
          title: "직접 경험하고 나서야 알게 된 작은 팁들",
          href: `${communityPath}/${categoryPath}/경험으로-배운-작은-팁들`,
        },
        {
          title: "이번 주에 커뮤니티에서 주목받은 이야기",
          href: `${communityPath}/${categoryPath}/이번-주-주목받은-이야기`,
        },
      ]
    : ALL_POSTS.map((post) => ({
        ...post,
        href: `${communityPath}${post.href.replace("/community", "")}`,
      }));

  return (
    <div className={`w-full ${edgeToEdge ? "" : "px-6 sm:px-10"}`}>
      <div className="mx-auto w-full max-w-[900px] pb-28">
        <section aria-labelledby="popular-posts-heading" className={edgeToEdge ? "" : "pt-16"}>
          <h2
            id="popular-posts-heading"
            className="text-[32px] font-bold tracking-[-0.03em] text-[#191f28]"
          >
            인기 게시글
          </h2>
          <ul className="mt-5 list-none p-0">
            {popularPosts.map((post) => (
              <PostItem key={post.href} post={post} />
            ))}
          </ul>
        </section>

        <section aria-labelledby="category-posts-heading" className="pt-24">
          <h2
            id="category-posts-heading"
            className="text-[32px] font-bold tracking-[-0.03em] text-[#191f28]"
          >
            {categoryLabel} 게시글
          </h2>
          <ul className="mt-5 list-none p-0">
            {categoryPosts.map((post) => (
              <PostItem key={post.href} post={post} />
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
