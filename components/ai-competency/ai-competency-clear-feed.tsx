"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

import { GAMES } from "@/lib/games/ai-competency-games";
import styles from "./ai-competency-clear-feed.module.css";

const AVATAR_COUNT = 50;
const USER_NAMES = ["유저1", "유저2"];

type ClearEvent = {
  avatarSrc: string;
  gameTitle: string;
  id: string;
  userName: string;
};

function createClearEvent(): ClearEvent {
  const avatarNumber = Math.floor(Math.random() * AVATAR_COUNT) + 1;
  const game = GAMES[Math.floor(Math.random() * GAMES.length)];
  const userName = USER_NAMES[Math.floor(Math.random() * USER_NAMES.length)];

  return {
    avatarSrc: `/images/ai-competency/user-chat/${String(avatarNumber).padStart(3, "0")}.webp`,
    gameTitle: game.title,
    id: `${Date.now()}-${Math.random()}`,
    userName,
  };
}

export function AiCompetencyClearFeed() {
  const [clearEvents, setClearEvents] = useState<ClearEvent[]>([]);

  useEffect(() => {
    const addClearEvent = () => {
      setClearEvents((events) => [...events, createClearEvent()].slice(-4));
    };

    addClearEvent();
    const intervalId = window.setInterval(addClearEvent, 3_000);

    return () => window.clearInterval(intervalId);
  }, []);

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
              src={clearEvent.avatarSrc}
              width={28}
            />
            <p className="min-w-0 truncate">
              <span className="font-semibold text-code-fg">{clearEvent.userName}</span>님, {clearEvent.gameTitle} 클리어!
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
