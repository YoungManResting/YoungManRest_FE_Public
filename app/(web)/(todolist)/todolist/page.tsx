import { TodoListPage } from "@/components/todolist/todo-list-page";

import { getKoreanTodayKey } from "./_lib/date";

export default function TodoListRoute() {
  return <TodoListPage initialDate={getKoreanTodayKey()} view="today" />;
}
