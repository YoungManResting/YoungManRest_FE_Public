import { Geist_Mono } from "next/font/google";
import localFont from "next/font/local";

/**
 * 본문 서체 — Pretendard Variable.
 *
 * Google Fonts에 없는 서체라서 `next/font/local`로 셀프 호스팅한다.
 * 파일은 `pretendard` npm 패키지(OFL-1.1)에서 가져오므로 저장소에 바이너리를 커밋하지 않는다.
 */
export const pretendard = localFont({
  src: "../node_modules/pretendard/dist/web/variable/woff2/PretendardVariable.woff2",
  // 가변 폰트 축(wght) 범위. 이 범위 안의 weight는 별도 파일 없이 모두 사용 가능하다.
  weight: "45 920",
  style: "normal",
  display: "swap",
  variable: "--font-pretendard",
  // Arial 기준 메트릭 오버라이드는 한글 폴백(Apple SD Gothic Neo 등)과 맞지 않아 끈다.
  adjustFontFallback: false,
  fallback: [
    "-apple-system",
    "BlinkMacSystemFont",
    "Apple SD Gothic Neo",
    "Segoe UI",
    "system-ui",
    "sans-serif",
  ],
});

/** 코드·터미널 UI용 고정폭 서체. 한글 글리프가 없어 Pretendard로 폴백된다. */
export const geistMono = Geist_Mono({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-geist-mono",
});
