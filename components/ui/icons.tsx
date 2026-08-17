import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement>;

function Svg({ children, ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      {children}
    </svg>
  );
}

export function ChevronIcon(props: IconProps) {
  return (
    <Svg strokeWidth={1.8} {...props}>
      <path d="m9 6 6 6-6 6" />
    </Svg>
  );
}

export function CheckIcon(props: IconProps) {
  return (
    <Svg strokeWidth={2} {...props}>
      <path d="m4.5 12.5 5 5 10-11" />
    </Svg>
  );
}

export function CalendarIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <rect x="3.5" y="5" width="17" height="15.5" rx="2" />
      <path d="M3.5 10h17M8 3.5V6M16 3.5V6" />
    </Svg>
  );
}

export function UsersIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <circle cx="9" cy="8.5" r="3.2" />
      <path d="M3 19.5c.9-3 2.9-4.5 6-4.5s5.1 1.5 6 4.5" />
      <path d="M16 5.6a3.2 3.2 0 0 1 0 5.8M17.4 15.4c2 .6 3.2 2 3.6 4.1" />
    </Svg>
  );
}

export function ArrowRightIcon(props: IconProps) {
  return (
    <Svg strokeWidth={1.8} {...props}>
      <path d="M4.5 12h14M13 6.5l5.5 5.5-5.5 5.5" />
    </Svg>
  );
}

export function GithubIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.7c-2.78.6-3.37-1.34-3.37-1.34-.45-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.89 1.53 2.34 1.09 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.94 0-1.09.39-1.98 1.03-2.68-.1-.25-.45-1.27.1-2.65 0 0 .83-.27 2.75 1.02a9.5 9.5 0 0 1 5 0c1.91-1.29 2.75-1.02 2.75-1.02.55 1.38.2 2.4.1 2.65.64.7 1.03 1.59 1.03 2.68 0 3.84-2.34 4.68-4.57 4.93.36.31.68.92.68 1.85v2.74c0 .27.18.58.69.48A10 10 0 0 0 12 2" />
    </svg>
  );
}

/* ---------------- 언어 로고 (직접 그린 커스텀 SVG) ---------------- */

/**
 * Java — 커피 컵과 증기. 공식 로고 색을 따른다.
 * 증기 #e76f00, 컵/받침 #5382a1
 */
export function JavaIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" {...props}>
      <g stroke="#e76f00" strokeLinecap="round">
        <path
          d="M11.3 2.1c-1.9 1.5-1.9 2.7 0 4.1 1.9 1.4 1.9 2.6 0 4"
          strokeWidth="1.5"
        />
        <path
          d="M15.2 4c-1.2.9-1.2 1.7 0 2.6 1.2.9 1.2 1.6 0 2.5"
          strokeWidth="1.3"
        />
      </g>
      <path
        d="M6.5 10.5h9.6v3.3a3.6 3.6 0 0 1-3.6 3.6h-2.4a3.6 3.6 0 0 1-3.6-3.6z"
        fill="#5382a1"
      />
      <g stroke="#5382a1" strokeLinecap="round" fill="none">
        <path d="M16.6 11.4c1.9-.5 3.1.2 3.1 1.5 0 1.2-1 2-2.6 2.3" strokeWidth="1.4" />
        <path d="M4.8 19.2c4.3 1.6 10.5 1.6 14.8 0" strokeWidth="1.6" />
        <path d="M7.2 21.6c2.9.8 6.9.8 9.8 0" strokeWidth="1.4" />
      </g>
    </svg>
  );
}

/**
 * Python — 맞물린 두 마리 뱀. 위쪽 파랑 #3776ab, 아래쪽 노랑 #ffd43b.
 * 아래쪽은 같은 실루엣을 중심점 기준 180° 회전해 그린다.
 */
const PYTHON_HALF =
  "M8.5 2H15.5A2.5 2.5 0 0 1 18 4.5V7.5A2.5 2.5 0 0 1 15.5 10H12V11.5A2.5 2.5 0 0 1 9.5 14H4.5A2.5 2.5 0 0 1 2 11.5V10.5A2.5 2.5 0 0 1 4.5 8H6V4.5A2.5 2.5 0 0 1 8.5 2Z";

export function PythonIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" {...props}>
      <g>
        <path d={PYTHON_HALF} fill="#3776ab" />
        <circle cx="8.8" cy="5.2" r="1" fill="#ffffff" />
      </g>
      <g transform="rotate(180 12 12)">
        <path d={PYTHON_HALF} fill="#ffd43b" />
        <circle cx="8.8" cy="5.2" r="1" fill="#ffffff" />
      </g>
    </svg>
  );
}
