/** 스터디 진행률을 나타내는 작은 도넛 링. 탐색기와 스터디 목록에서 함께 쓴다. */
export function StudyProgressIcon({
  progress,
  className = "size-4",
}: {
  progress: number;
  className?: string;
}) {
  const radius = 8;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.min(100, Math.max(0, progress));
  const dashOffset = circumference * (1 - clamped / 100);

  return (
    <svg
      aria-hidden="true"
      className={`shrink-0 -rotate-90 ${className}`}
      viewBox="0 0 22 22"
    >
      <circle
        cx="11"
        cy="11"
        fill="none"
        r={radius}
        stroke="var(--color-code-border)"
        strokeWidth="3"
      />
      <circle
        cx="11"
        cy="11"
        fill="none"
        r={radius}
        stroke="#72c892"
        strokeDasharray={circumference}
        strokeDashoffset={dashOffset}
        strokeLinecap="round"
        strokeWidth="3"
      />
    </svg>
  );
}
