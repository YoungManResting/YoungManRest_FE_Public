import { ChevronDown, ChevronRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { AiSummary } from "@/components/community/ai-summary";
import { CommunityPostViewTracker } from "@/components/community/community-post-view-tracker";
import { parseCommunityPostSlug } from "@/lib/community/post-url";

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

const RELATED_POSTS = [
  {
    slug: "꾸준히-공부하는-방법",
    title: "요즘 개발 공부를 꾸준히 이어가는 나만의 방법",
    excerpt:
      "매일 조금씩 공부를 이어가기 위해 정한 현실적인 규칙들을 나눕니다.",
  },
  {
    slug: "처음-참여하는-사람을-위한-안내",
    title: "커뮤니티에 처음 참여하는 사람을 위한 안내",
    excerpt: "더 편안하고 좋은 대화를 만들기 위한 작은 약속을 소개합니다.",
  },
  {
    slug: "오늘의-고민",
    title: "함께 이야기해 보고 싶은 오늘의 고민",
    excerpt: "혼자 답을 찾기 어려운 고민을 자유롭게 나눠 보세요.",
  },
];

const FAQS = [
  {
    question: "커뮤니티 글은 누구나 작성할 수 있나요?",
    answer:
      "로그인한 회원이라면 관심 있는 카테고리를 선택해 자유롭게 글을 작성할 수 있습니다.",
  },
  {
    question: "게시글에 댓글을 남기려면 어떻게 하나요?",
    answer: "로그인 후 게시글 하단의 댓글 입력란에서 의견을 남길 수 있습니다.",
  },
  {
    question: "커뮤니티 이용 시 지켜야 할 규칙이 있나요?",
    answer:
      "서로를 존중하는 대화를 부탁드립니다. 광고성·혐오성 콘텐츠는 운영 정책에 따라 제한될 수 있습니다.",
  },
];

function titleFromSlug(slug: string) {
  return POST_TITLES[slug] ?? slug.replaceAll("-", " ");
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ category: string; slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const { title } = parseCommunityPostSlug(slug);

  return {
    title: `${titleFromSlug(title)} - 쉬었음.com`,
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
  const title = titleFromSlug(postSlug);

  return (
    <article className="min-h-full overflow-x-hidden bg-white text-[#333d4b]">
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
        <div className="mb-8 flex aspect-7/4 items-center justify-center overflow-hidden rounded-xl bg-linear-to-br from-[#eaf3ff] via-[#f5f9ff] to-[#e7f8f4]">
          <Image
            alt="쉬었음.com"
            className="h-auto w-[min(240px,55%)]"
            height={96}
            src="/images/brand/rested-social-card.png"
            width={240}
          />
        </div>

        <h1 className="text-[32px] font-bold leading-tight tracking-[-0.04em] text-[#191f28] md:text-5xl">
          {title}
        </h1>
        <div className="mt-5 flex flex-wrap gap-2 text-[13px] font-semibold">
          <span className="rounded-lg bg-[#f2f4f6] px-2.5 py-1 text-[#6b7684]">
            닉네임
          </span>
          <span className="rounded-lg bg-[#f2f4f6] px-2.5 py-1 text-[#6b7684]">
            2026년 8월 16일
          </span>
          <span className="rounded-lg bg-[#f2f4f6] px-2.5 py-1 text-[#6b7684]">
            개발 이야기
          </span>
          <span className="rounded-lg bg-[#f2f4f6] px-2.5 py-1 text-[#6b7684]">
            커뮤니티
          </span>
        </div>
        <div className="mt-5">
          <AiSummary>
            여러분은 요즘 어떤 방식으로 공부와 일을 꾸준히 이어가고 있나요?
          </AiSummary>
        </div>
      </header>

      <div className="space-y-7 text-[17px] leading-[1.8] tracking-[-0.01em] text-[#333d4b]">
        <p>
          혼자 고민하던 이야기를 편하게 나누고 싶어 글을 남깁니다. 정답을
          찾기보다, 각자 해 본 방식과 그 과정에서 느낀 점을 함께 듣고 싶어요.
        </p>
        <p>
          작은 습관 하나를 오래 이어가는 일은 생각보다 어렵습니다. 그래서 거창한
          목표보다 오늘 할 수 있는 가장 작은 단위를 정하고, 꾸준히 돌아볼 수
          있는 환경을 만드는 데 집중하게 됐습니다.
        </p>
        <p>
          비슷한 경험이 있다면 부담 없이 댓글로 남겨 주세요. 누군가에게는 다음
          한 걸음을 시작하는 데 필요한 작은 힌트가 될 수 있습니다.
        </p>
      </div>

      <div className="mt-12 pt-7">
        <p className="text-sm font-semibold text-[#6b7684]">댓글 3</p>
        <div className="mt-4 rounded-xl border border-[#e5e8eb] px-5 py-4 text-[15px] text-[#8b95a1]">
          로그인 후 의견을 남길 수 있습니다.
        </div>
      </div>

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
          {RELATED_POSTS.map((post) => (
            <li key={post.slug}>
              <Link
                className="flex min-w-0 gap-4 text-[#333d4b] transition-colors hover:text-[#3182f6]"
                href={`/community/${categoryPath}/${post.slug}`}
              >
                <span className="min-w-0 flex-1">
                  <span className="block line-clamp-2 text-lg font-bold leading-[1.45]">
                    {post.title}
                  </span>
                  <span className="mt-2 block line-clamp-2 text-[15px] font-normal leading-[1.6] text-[#6b7684]">
                    {post.excerpt}
                  </span>
                  <span className="mt-2 block text-[13px] font-medium leading-[1.45] text-[#8b95a1]">
                    2026. 8. 16.
                  </span>
                </span>
                <Image
                  alt=""
                  aria-hidden="true"
                  className="h-[90px] w-[130px] shrink-0 rounded-xl bg-[#f2f4f6] object-contain p-5"
                  height={90}
                  src="/images/brand/rested-social-card.png"
                  width={130}
                />
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="faq-title" className="mt-10 bg-white">
        <h2
          className="text-xl font-bold leading-[1.35] text-[#111827]"
          id="faq-title"
        >
          자주 묻는 질문
        </h2>
        <div className="mt-4">
          {FAQS.map((faq) => (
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
    </article>
  );
}
