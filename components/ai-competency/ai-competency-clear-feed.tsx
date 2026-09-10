"use client";

import Image from "next/image";
import { avatarSource, type ClearEvent } from "@/lib/ai-competency/community-api";
import styles from "./ai-competency-clear-feed.module.css";

export function AiCompetencyClearFeed({ clearEvents }: { clearEvents: ClearEvent[] }) {
  return (
    <section aria-label="게임 클리어 알림" className="flex size-full flex-col overflow-hidden p-3 text-code-fg">
      <p className="mb-2 text-xs font-semibold text-code-dim">실시간 클리어</p>
      <div aria-live="polite" className="thin-scroll flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto">
        {clearEvents.map((clearEvent) => (
          <div key={clearEvent.id} className={`${styles.item} flex items-center gap-2 text-sm`}>
            <Image
              alt=""
              className="size-7 shrink-0 rounded-full object-cover"
              height={28}
              src={avatarSource(clearEvent.avatarNumber)}
              width={28}
            />
            <p className="min-w-0 truncate">
              <span className="font-semibold text-code-fg">{clearEvent.displayName}</span>님, {clearEvent.gameTitle} 클리어!
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
