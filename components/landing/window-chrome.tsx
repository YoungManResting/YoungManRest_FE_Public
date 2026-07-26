import {
  AccountIcon,
  BellIcon,
  BranchIcon,
  CheckIcon,
  ChevronIcon,
  DebugIcon,
  ErrorIcon,
  ExtensionsIcon,
  FilesIcon,
  FolderIcon,
  GearIcon,
  SearchIcon,
  WarnIcon,
} from "@/components/icons";

/* ------------------------------------------------------------------ */
/* macOS traffic lights                                                */
/* ------------------------------------------------------------------ */

export function TrafficLights() {
  return (
    <div className="group flex items-center gap-2" aria-hidden="true">
      <span className="flex size-3 items-center justify-center rounded-full bg-[#ff5f57] text-[7px] font-bold text-black/55 opacity-100">
        <span className="opacity-0 transition-opacity group-hover:opacity-100">
          ✕
        </span>
      </span>
      <span className="flex size-3 items-center justify-center rounded-full bg-[#febc2e] text-[8px] font-bold text-black/55">
        <span className="opacity-0 transition-opacity group-hover:opacity-100">
          −
        </span>
      </span>
      <span className="flex size-3 items-center justify-center rounded-full bg-[#28c840] text-[7px] font-bold text-black/55">
        <span className="opacity-0 transition-opacity group-hover:opacity-100">
          ⤢
        </span>
      </span>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* window title bar                                                    */
/* ------------------------------------------------------------------ */

export function TitleBar({ title }: { title: string }) {
  return (
    <div className="flex h-10 items-center gap-4 border-b border-code-border bg-code-panel px-4">
      <TrafficLights />
      <div className="flex min-w-0 flex-1 items-center justify-center gap-2">
        <span className="truncate font-mono text-[12px] text-code-dim">
          {title}
        </span>
      </div>
      <div className="flex items-center gap-2 text-code-faint" aria-hidden="true">
        <span className="hidden h-5 w-7 rounded border border-code-border sm:block" />
        <span className="hidden h-5 w-7 rounded border border-code-border sm:block" />
        <ChevronIcon className="size-3.5 rotate-90" />
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* activity bar                                                        */
/* ------------------------------------------------------------------ */

const ACTIVITY_ITEMS = [
  { icon: FilesIcon, label: "탐색기", active: true },
  { icon: SearchIcon, label: "검색" },
  { icon: BranchIcon, label: "소스 제어", badge: "3" },
  { icon: DebugIcon, label: "실행 및 디버그" },
  { icon: ExtensionsIcon, label: "확장" },
];

export function ActivityBar() {
  return (
    <div
      className="hidden w-12 shrink-0 flex-col items-center border-r border-code-border bg-code-panel py-2 md:flex"
      aria-hidden="true"
    >
      {ACTIVITY_ITEMS.map(({ icon: Icon, label, active, badge }) => (
        <div
          key={label}
          title={label}
          className={`relative flex size-12 items-center justify-center ${
            active ? "text-code-fg" : "text-code-faint"
          }`}
        >
          {active && (
            <span className="absolute left-0 top-1/2 h-7 w-0.5 -translate-y-1/2 bg-code-fg" />
          )}
          <Icon className="size-[22px]" />
          {badge && (
            <span className="absolute bottom-2.5 right-2 flex size-4 items-center justify-center rounded-full bg-accent text-[9px] font-semibold text-white">
              {badge}
            </span>
          )}
        </div>
      ))}
      <div className="mt-auto flex flex-col items-center gap-1 text-code-faint">
        <AccountIcon className="size-[22px]" />
        <GearIcon className="mt-3 size-[22px]" />
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* explorer sidebar                                                    */
/* ------------------------------------------------------------------ */

type FileKind = "ts" | "tsx" | "md" | "json";

const FILE_COLOR: Record<FileKind, string> = {
  ts: "text-[#519aba]",
  tsx: "text-[#519aba]",
  md: "text-[#519aba]",
  json: "text-[#cbcb41]",
};

const FILE_LABEL: Record<FileKind, string> = {
  ts: "TS",
  tsx: "TSX",
  md: "MD",
  json: "{ }",
};

function FileRow({
  name,
  kind,
  depth = 1,
  active,
  status,
}: {
  name: string;
  kind: FileKind;
  depth?: number;
  active?: boolean;
  status?: "M" | "U";
}) {
  return (
    <div
      className={`flex items-center gap-2 py-[3px] pr-2 text-[12.5px] ${
        active ? "bg-white/[0.07] text-code-fg" : "text-code-dim"
      }`}
      style={{ paddingLeft: `${depth * 14 + 8}px` }}
    >
      <span
        className={`w-6 shrink-0 font-mono text-[9px] font-bold ${FILE_COLOR[kind]}`}
      >
        {FILE_LABEL[kind]}
      </span>
      <span className="truncate">{name}</span>
      {status && (
        <span
          className={`ml-auto font-mono text-[11px] ${
            status === "M" ? "text-[#e2c08d]" : "text-[#73c991]"
          }`}
        >
          {status}
        </span>
      )}
    </div>
  );
}

function FolderRow({
  name,
  depth = 1,
  open = true,
}: {
  name: string;
  depth?: number;
  open?: boolean;
}) {
  return (
    <div
      className="flex items-center gap-1.5 py-[3px] text-[12.5px] text-code-fg"
      style={{ paddingLeft: `${depth * 14 - 4}px` }}
    >
      <ChevronIcon
        className={`size-3 shrink-0 text-code-faint ${open ? "rotate-90" : ""}`}
      />
      <FolderIcon className="size-4 shrink-0 text-[#dcb67a]" />
      <span className="truncate">{name}</span>
    </div>
  );
}

export function Explorer() {
  return (
    <aside
      className="hidden w-56 shrink-0 flex-col border-r border-code-border bg-code-panel lg:flex"
      aria-hidden="true"
    >
      <div className="flex h-9 items-center justify-between px-4 text-[11px] font-medium uppercase tracking-[0.12em] text-code-dim">
        탐색기
        <span className="text-code-faint">···</span>
      </div>
      <div className="flex items-center gap-1.5 px-2 py-1 text-[11px] font-semibold uppercase tracking-wide text-code-fg">
        <ChevronIcon className="size-3 rotate-90 text-code-faint" />
        쉬었음-스터디
      </div>
      <div className="overflow-hidden pt-1">
        <FolderRow name="알고리즘" />
        <FileRow name="이분탐색.ts" kind="ts" depth={2} status="M" />
        <FileRow name="DP-냅색.ts" kind="ts" depth={2} />
        <FileRow name="그래프-BFS.ts" kind="ts" depth={2} status="U" />
        <FolderRow name="회고" />
        <FileRow name="2026-07-4주차.md" kind="md" depth={2} />
        <FolderRow name="일정" />
        <FileRow name="일정.tsx" kind="tsx" depth={2} />
        <FileRow name="쉬었음.ts" kind="ts" active />
        <FileRow name="README.md" kind="md" />
        <FileRow name="package.json" kind="json" />
      </div>
      <div className="mt-auto border-t border-code-border px-4 py-2.5 text-[11px] text-code-faint">
        <div className="flex items-center gap-1.5">
          <CheckIcon className="size-3.5 text-[#73c991]" />
          오늘 커밋 4개
        </div>
      </div>
    </aside>
  );
}

/* ------------------------------------------------------------------ */
/* status bar                                                          */
/* ------------------------------------------------------------------ */

export function StatusBar() {
  return (
    <div className="flex h-[26px] items-center gap-3 border-t border-code-border bg-code-panel pr-3 text-[11.5px] text-code-dim">
      <span className="flex h-full items-center gap-1.5 bg-accent px-2.5 font-medium text-white">
        쉬었음.com
      </span>
      <span className="flex items-center gap-1.5">
        <BranchIcon className="size-3.5" />
        main*
      </span>
      <span className="flex items-center gap-1.5">
        <ErrorIcon className="size-3.5" />0
        <WarnIcon className="ml-1.5 size-3.5" />0
      </span>
      <span className="ml-auto hidden items-center gap-1.5 text-[#73c991] sm:flex">
        <CheckIcon className="size-3.5" />
        오늘의 문제 3/3
      </span>
      <span className="hidden md:inline">Ln 16, Col 32</span>
      <span className="hidden lg:inline">Spaces: 2</span>
      <span className="hidden lg:inline">UTF-8</span>
      <span className="hidden sm:inline">TypeScript</span>
      <BellIcon className="size-3.5" />
    </div>
  );
}
