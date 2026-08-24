import { AttendanceCheckSection } from "./_components/attendance-check-section";
import { TodayItIssueSection } from "./_components/today-it-issue-section";

/** 모바일 홈 탭에서 표시하는 웹뷰 전용 화면. */
const MOCK_NICKNAME = "닉네임";

const DEBUG_CARD_COLORS = [
  '#E9F8EF',
  '#FFF4E5',
  '#FCEEF4',
  '#F0EDFF',
  '#E9F8F8',
  '#FFF8CC',
  '#F5EFE8',
  '#EDEFF2',
] as const;

export default function WebviewHomePage() {
  return (
    <main className="webview-content w-full flex-1 bg-white pb-[100px]">
      <div className="flex flex-col gap-3">
        <AttendanceCheckSection nickname={MOCK_NICKNAME} />
        <TodayItIssueSection />
        {DEBUG_CARD_COLORS.map((backgroundColor, index) => (
          <div
            key={index}
            aria-hidden="true"
            className="h-[90px] w-full rounded-lg"
            style={{ backgroundColor }}
          />
        ))}
      </div>
    </main>
  );
}
