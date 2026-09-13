import { TodoListPage } from "@/components/todo-list/todo-list-page";
import { getBusinessTodayKey } from "@/lib/business-time";
import { getSessionTodoHistory, getSessionUser } from "@/lib/session";
import { redirect } from "next/navigation";

export default async function TodoHistoryRoute({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const initialDate = getBusinessTodayKey();
  const user = await getSessionUser();
  if (!user?.authenticated) redirect("/login");

  const { page: pageParam } = await searchParams;
  const page = Math.max(Number(pageParam) || 0, 0);
  const history = await getSessionTodoHistory(page, "scheduled");
  return (
    <TodoListPage
      initialDate={initialDate}
      initialItems={history.todos}
      pagination={history}
      view="history"
    />
  );
}
