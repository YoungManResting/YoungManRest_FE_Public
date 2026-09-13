import type { Metadata } from "next";

import { TodoListLanding } from "@/components/todo-list/todo-list-landing";
import { getSessionUser } from "@/lib/session";

const PAGE_PATH = "/todolist";
const PAGE_TITLE = "무료 투두리스트와 일정 관리 - 쉬었음.com";
const PAGE_DESCRIPTION = "시작일과 마감일을 달력·오늘·목록으로 정리하는 쉬었음.com 개인 투두리스트입니다.";

export const metadata: Metadata = {
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  keywords: ["투두리스트", "무료 투두리스트", "일정 관리", "계획 관리", "할 일 관리", "캘린더"],
  alternates: { canonical: PAGE_PATH },
  robots: { index: true, follow: true },
  openGraph: {
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    url: PAGE_PATH,
    type: "website",
    locale: "ko_KR",
  },
  twitter: { card: "summary", title: PAGE_TITLE, description: PAGE_DESCRIPTION },
};

export default async function TodoListIntroductionPage() {
  const user = await getSessionUser();
  return <TodoListLanding isAuthenticated={user?.authenticated ?? false} />;
}
