import { TodoListPage } from "@/components/todo-list/todo-list-page";
import { getBusinessTodayKey } from "@/lib/business-time";
import { getSessionTodos } from "@/lib/session";

export default async function TodoListRoute() {
  const initialDate = getBusinessTodayKey();
  const { todos } = await getSessionTodos(initialDate);
  return <TodoListPage initialDate={initialDate} initialItems={todos} view="today" />;
}
