const FALLBACK_IMAGE = "/images/vibe-coach/audience-senior.webp";

const AUDIENCE_IMAGES: Record<string, string> = {
  "초·중·고등학생": "/images/vibe-coach/audience-school.webp",
  대학생: "/images/vibe-coach/audience-college.webp",
  직장인: "/images/vibe-coach/audience-worker.webp",
  시니어: "/images/vibe-coach/audience-senior-couple.webp",
};

/** 오디언스 이름에 대응하는 캐릭터 이미지와 배경 제거 여부를 반환한다. */
export function vibeCoachAudienceImage(audienceName: string) {
  const src = AUDIENCE_IMAGES[audienceName] ?? FALLBACK_IMAGE;
  return { src, isCutout: src !== FALLBACK_IMAGE };
}
