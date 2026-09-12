import { TodoListPage } from "@/components/todo-list/todo-list-page";
import { getBusinessTodayKey } from "@/lib/business-time";
import { getSessionTodos, getSessionUser } from "@/lib/session";
import { redirect } from "next/navigation";

export default async function TodoListRoute() {
  const initialDate = getBusinessTodayKey();
  const user = await getSessionUser();
  if (!user?.authenticated) redirect("/login");

  const { todos } = await getSessionTodos();
  return <TodoListPage initialDate={initialDate} initialItems={todos} view="calendar" />;
}
