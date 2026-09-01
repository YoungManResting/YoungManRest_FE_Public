const KOREA_TIME_ZONE = "Asia/Seoul";

/** 커뮤니티에서 공통으로 사용하는 게시 시각 표기다. */
export function formatCommunityPostDate(createdAt: string) {
  return new Intl.DateTimeFormat("ko-KR", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: KOREA_TIME_ZONE,
  }).format(new Date(createdAt));
}

/** 목록 메타데이터용 고정 폭 날짜 표기다. */
export function formatCommunityPostListDate(createdAt: string) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    timeZone: KOREA_TIME_ZONE,
  }).formatToParts(new Date(createdAt));
  const value = Object.fromEntries(parts.map((part) => [part.type, part.value]));

  return `${value.year}.${value.month}.${value.day}`;
}
