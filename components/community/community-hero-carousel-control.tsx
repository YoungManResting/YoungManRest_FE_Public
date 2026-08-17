type CommunityHeroCarouselControlProps = {
  currentIndex: number;
  total: number;
  onSelect: (index: number) => void;
};

/** 히어로 썸네일 위에 표시하는 공통 캐러셀 인디케이터 오버레이. */
export function CommunityHeroCarouselControl({
  currentIndex,
  total,
  onSelect,
}: CommunityHeroCarouselControlProps) {
  return (
    <div
      aria-label="추천 게시글 선택"
      className="absolute bottom-3 right-3 z-10 flex items-center gap-2.5 rounded-full bg-black/55 px-3 py-2 shadow-sm backdrop-blur-sm"
      role="group"
    >
      {Array.from({ length: total }, (_, index) => {
        const isActive = index === currentIndex;

        return (
          <button
            key={index}
            type="button"
            aria-label={`${index + 1}번째 게시글 보기`}
            aria-current={isActive ? "true" : undefined}
            onClick={(event) => {
              event.stopPropagation();
              onSelect(index);
            }}
            className={`size-2 cursor-pointer rounded-full border-0 p-0 transition-colors ${
              isActive ? "bg-[#3182f6]" : "bg-[#d1d6db] hover:bg-[#8b95a1]"
            }`}
          />
        );
      })}
    </div>
  );
}
