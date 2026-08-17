import { TodoListPage } from "@/components/todolist/todo-list-page";
import { getBusinessTodayKey } from "@/lib/business-time";
import { getSessionTodos } from "@/lib/session";

export default async function TodoHistoryRoute() {
  const initialDate = getBusinessTodayKey();
  const { todos } = await getSessionTodos();
  return <TodoListPage initialDate={initialDate} initialItems={todos} view="history" />;
}
