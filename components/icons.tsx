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

export function SearchIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <circle cx="11" cy="11" r="6.5" />
      <path d="m16 16 4.5 4.5" />
    </Svg>
  );
}

/* ---------------- activity bar ---------------- */

export function FilesIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M14 3H7a1.6 1.6 0 0 0-1.6 1.6v14.8A1.6 1.6 0 0 0 7 21h10a1.6 1.6 0 0 0 1.6-1.6V7.6z" />
      <path d="M14 3v4.6h4.6" />
    </Svg>
  );
}

export function BranchIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <circle cx="7" cy="5.5" r="2.2" />
      <circle cx="7" cy="18.5" r="2.2" />
      <circle cx="17" cy="9" r="2.2" />
      <path d="M7 7.7v8.6M17 11.2c0 3-2.6 3.6-5.4 4.1-1.9.4-2.9 1.1-3.3 2" />
    </Svg>
  );
}

export function DebugIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="m6.5 4.5 12 7.5-12 7.5z" />
      <circle cx="18.5" cy="12" r="0" />
    </Svg>
  );
}

export function ExtensionsIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <rect x="3.5" y="3.5" width="7" height="7" rx="1" />
      <rect x="13.5" y="3.5" width="7" height="7" rx="1" />
      <rect x="3.5" y="13.5" width="7" height="7" rx="1" />
      <path d="M17 13.5v7M13.5 17h7" />
    </Svg>
  );
}

export function AccountIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <circle cx="12" cy="8.5" r="3.5" />
      <path d="M5 20c1.2-3.4 3.7-5 7-5s5.8 1.6 7 5" />
    </Svg>
  );
}

export function GearIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <circle cx="12" cy="12" r="3" />
      <path d="M12 2.8v2.4M12 18.8v2.4M4.5 7.5l2 1.2M17.5 15.3l2 1.2M4.5 16.5l2-1.2M17.5 8.7l2-1.2" />
    </Svg>
  );
}

/* ---------------- explorer ---------------- */

export function ChevronIcon(props: IconProps) {
  return (
    <Svg strokeWidth={1.8} {...props}>
      <path d="m9 6 6 6-6 6" />
    </Svg>
  );
}

export function FolderIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M3.5 6.8c0-.9.7-1.6 1.6-1.6h3.4l1.8 2h8.6c.9 0 1.6.7 1.6 1.6v8.4c0 .9-.7 1.6-1.6 1.6H5.1c-.9 0-1.6-.7-1.6-1.6z" />
    </Svg>
  );
}

/* ---------------- status bar / features ---------------- */

export function ErrorIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <circle cx="12" cy="12" r="8.5" />
      <path d="m9.5 9.5 5 5M14.5 9.5l-5 5" />
    </Svg>
  );
}

export function WarnIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M12 4.5 21 19.5H3z" />
      <path d="M12 10v4M12 16.6v.1" />
    </Svg>
  );
}

export function BellIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M6.5 10a5.5 5.5 0 0 1 11 0c0 4 1.5 5.5 1.5 5.5H5S6.5 14 6.5 10" />
      <path d="M10.2 19a2 2 0 0 0 3.6 0" />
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

export function BracketsIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M9 4.5H6.6A1.6 1.6 0 0 0 5 6.1v3.3L3.5 12 5 14.6v3.3c0 .9.7 1.6 1.6 1.6H9M15 4.5h2.4c.9 0 1.6.7 1.6 1.6v3.3L20.5 12 19 14.6v3.3c0 .9-.7 1.6-1.6 1.6H15" />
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

export function PullRequestIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <circle cx="6.5" cy="5.5" r="2.2" />
      <circle cx="6.5" cy="18.5" r="2.2" />
      <circle cx="17.5" cy="18.5" r="2.2" />
      <path d="M6.5 7.7v8.6M17.5 16.3V9.5a2 2 0 0 0-2-2h-3.2M14.4 5.4 12 7.5l2.4 2.1" />
    </Svg>
  );
}

export function NotebookIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M6 3.5h12.4c.6 0 1.1.5 1.1 1.1v14.8c0 .6-.5 1.1-1.1 1.1H6" />
      <path d="M6 3.5A1.5 1.5 0 0 0 4.5 5v14A1.5 1.5 0 0 0 6 20.5M9 8.5h7M9 12h7M9 15.5h4" />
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

export function TerminalIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <rect x="3" y="4.5" width="18" height="15" rx="2" />
      <path d="m7 10 2.5 2.5L7 15M12.5 15.5H17" />
    </Svg>
  );
}

export function SparkIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M12 3.5l1.9 4.9 4.9 1.9-4.9 1.9L12 17.1l-1.9-4.9L5.2 10.3l4.9-1.9z" />
      <path d="M18.5 16.5l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7z" />
    </Svg>
  );
}

export function TrophyIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M7.5 4.5h9v4a4.5 4.5 0 0 1-9 0z" />
      <path d="M7.5 6H5a2.5 2.5 0 0 0 2.5 2.5M16.5 6H19a2.5 2.5 0 0 1-2.5 2.5M12 13v3.5M8.5 20h7" />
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

export function ArrowRightIcon(props: IconProps) {
  return (
    <Svg strokeWidth={1.8} {...props}>
      <path d="M4.5 12h14M13 6.5l5.5 5.5-5.5 5.5" />
    </Svg>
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
