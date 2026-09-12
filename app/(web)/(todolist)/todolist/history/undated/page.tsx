import { TodoListPage } from "@/components/todo-list/todo-list-page";
import { getBusinessTodayKey } from "@/lib/business-time";
import { getSessionTodoHistory, getSessionUser } from "@/lib/session";
import { redirect } from "next/navigation";

export default async function UndatedTodoHistoryRoute({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const user = await getSessionUser();
  if (!user?.authenticated) redirect("/login");

  const { page: pageParam } = await searchParams;
  const page = Math.max(Number(pageParam) || 0, 0);
  const history = await getSessionTodoHistory(page, "undated");

  return (
    <TodoListPage
      historyKind="undated"
      initialDate={getBusinessTodayKey()}
      initialItems={history.todos}
      key={history.page}
      pagination={history}
      view="history"
    />
  );
}
