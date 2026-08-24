export type CommunityHeroPost = {
  title: string;
  href: string;
};

/** 커뮤니티 히어로 캐러셀과 홈 웹뷰가 함께 쓰는 추천 게시글 목록. */
export const COMMUNITY_HERO_POSTS: CommunityHeroPost[] = [
  {
    title: "좋은 개발자는 어떻게 오래 성장할까?",
    href: "/community/article",
  },
  {
    title: "첫 이직을 준비하며 알게 된 것들",
    href: "/community/article",
  },
  {
    title: "사이드 프로젝트를 끝까지 완성하는 방법",
    href: "/community/find",
  },
  {
    title: "매일 한 문제로 만든 꾸준한 알고리즘 습관",
    href: "/community/article",
  },
  {
    title: "이번 주에 놓치면 아쉬운 개발 이야기 모음",
    href: "/community/article",
  },
];

/** 히어로 캐러셀 썸네일 이미지. */
export const COMMUNITY_HERO_IMAGE = "/images/brand/rested-social-card.png";
