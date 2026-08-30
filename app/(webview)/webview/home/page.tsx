import { connection } from "next/server";

import { CommunityPostNavigation } from "@/components/community/webview/community-post-navigation";
import { AttendanceCheckSection } from "./_components/attendance-check-section";
import { TodayItIssueSection } from "./_components/today-it-issue-section";
import { TodayTodoSection } from "./_components/today-todo-section";
import { getBusinessTodayKey } from "@/lib/business-time";
import { getCommunityPosts } from "@/lib/community/server-api";
import { getSessionTodos, getSessionUser } from "@/lib/session";

/** 모바일 홈 탭에서 표시하는 웹뷰 전용 화면. */
export default async function WebviewHomePage() {
  await connection();
  const today = getBusinessTodayKey();
  const [posts, { todos }, user] = await Promise.all([
    getCommunityPosts(),
    getSessionTodos(today),
    getSessionUser(),
  ]);
  const latestPostWithImage = posts.find((post) => post.thumbnailUrl) ?? null;

  return (
    <main className="webview-content w-full flex-1 bg-white pb-[100px]">
      <div className="flex flex-col gap-3">
        <AttendanceCheckSection nickname={user?.nickname ?? "회원"} />
        <TodayTodoSection date={today} todos={todos} />
        <CommunityPostNavigation>
          <TodayItIssueSection post={latestPostWithImage} />
        </CommunityPostNavigation>
      </div>
    </main>
  );
}
