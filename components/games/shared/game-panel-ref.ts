/** 시작 버튼의 스크롤 위치를 이어받지 않고 첫 자극부터 화면 안에 표시한다. */
export function revealGamePanel(panel: HTMLDivElement | null): void {
  panel?.scrollIntoView({ block: "start", behavior: "instant" });
}
