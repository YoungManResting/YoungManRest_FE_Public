import { redirect } from "next/navigation";

import { TodoListPage } from "@/components/todo-list/todo-list-page";
import { getBusinessTodayKey } from "@/lib/business-time";
import { getSessionTodos, getSessionUser } from "@/lib/session";

export default async function TodoCalendarRoute() {
  const initialDate = getBusinessTodayKey();
  const user = await getSessionUser();
  if (!user?.authenticated) redirect("/login");

  const { todos } = await getSessionTodos();
  return <TodoListPage initialDate={initialDate} initialItems={todos} view="calendar" />;
}
