import {
  BracketsIcon,
  CalendarIcon,
  GithubIcon,
  NotebookIcon,
  PullRequestIcon,
  TerminalIcon,
  TrophyIcon,
  UsersIcon,
} from "@/components/icons";

const APPS = [
  { icon: TerminalIcon, tint: "from-[#3a3a3c] to-[#1c1c1e]", running: true },
  { icon: BracketsIcon, tint: "from-[#2b9df4] to-[#0a63b8]", running: true },
  { icon: CalendarIcon, tint: "from-[#ff6b6b] to-[#c2255c]", running: true },
  { icon: PullRequestIcon, tint: "from-[#8b7bf7] to-[#5b3fd6]" },
  { icon: NotebookIcon, tint: "from-[#ffd66b] to-[#e09b1a]" },
  { icon: UsersIcon, tint: "from-[#4bd6a5] to-[#12866a]" },
  { icon: GithubIcon, tint: "from-[#5a5a60] to-[#26262a]" },
  { icon: TrophyIcon, tint: "from-[#ff9f5a] to-[#d4581a]" },
];

/** Purely decorative macOS dock. */
export function Dock() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none flex justify-center px-4 pb-6"
    >
      <div className="flex items-end gap-2.5 rounded-[22px] border border-white/10 bg-white/[0.07] px-3 py-2.5 backdrop-blur-2xl">
        {APPS.map(({ icon: Icon, tint, running }, i) => (
          <div key={i} className="flex flex-col items-center gap-1">
            <div
              className={`flex size-11 items-center justify-center rounded-[13px] bg-gradient-to-b ${tint} text-white/90 shadow-[0_1px_0_rgba(255,255,255,0.25)_inset,0_6px_14px_-6px_rgba(0,0,0,0.8)]`}
            >
              <Icon className="size-[22px]" />
            </div>
            <span
              className={`size-[3px] rounded-full ${
                running ? "bg-white/70" : "bg-transparent"
              }`}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
