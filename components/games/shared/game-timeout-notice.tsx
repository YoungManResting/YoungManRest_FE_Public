import type { ReactNode } from "react";
import styles from "@/components/games/shared/game-timeout-notice.module.css";

export function GameTimeoutNotice({ children }: { children?: ReactNode }) {
  return <div className={styles.overlay} role="status"><div><span aria-hidden="true">ⓘ</span><p>{children ?? <>제한 시간이 지났습니다.<br />더 빠르게 응답해 주세요.</>}</p></div></div>;
}
