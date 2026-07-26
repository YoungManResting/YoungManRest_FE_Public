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

/* ---------------- macOS menu bar ---------------- */

export function AppleIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M16.36 12.68c.02 2.5 2.19 3.33 2.22 3.34-.02.06-.35 1.2-1.15 2.37-.7 1.02-1.42 2.03-2.56 2.05-1.12.02-1.48-.66-2.76-.66-1.28 0-1.68.64-2.74.68-1.1.04-1.94-1.1-2.64-2.11-1.53-2.22-2.7-6.27-1.13-9 .78-1.36 2.17-2.22 3.68-2.24 1.08-.02 2.1.73 2.76.73.66 0 1.9-.9 3.2-.77.55.02 2.09.2 3.08 1.5-.08.05-1.84 1.07-1.82 3.2M14.3 4.4c.58-.7.98-1.68.87-2.65-.85.03-1.88.57-2.49 1.27-.54.62-1.01 1.62-.88 2.57.95.08 1.9-.48 2.5-1.19" />
    </svg>
  );
}

export function WifiIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M2.5 8.5a13.5 13.5 0 0 1 19 0M5.8 12a9 9 0 0 1 12.4 0M9 15.4a4.5 4.5 0 0 1 6 0" />
      <circle cx="12" cy="18.8" r=".9" fill="currentColor" stroke="none" />
    </Svg>
  );
}

export function BatteryIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <rect x="2" y="8" width="17" height="8" rx="2.4" />
      <path d="M21 11v2" />
      <rect
        x="3.6"
        y="9.6"
        width="11"
        height="4.8"
        rx="1.2"
        fill="currentColor"
        stroke="none"
      />
    </Svg>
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

export function ControlCenterIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M4 8h16M4 16h16" />
      <circle cx="9" cy="8" r="2" fill="currentColor" stroke="none" />
      <circle cx="15" cy="16" r="2" fill="currentColor" stroke="none" />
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
