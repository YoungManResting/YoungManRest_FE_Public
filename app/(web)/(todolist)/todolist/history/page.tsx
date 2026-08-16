import { TodoListPage } from "@/components/todolist/todo-list-page";

import { getKoreanTodayKey } from "../_lib/date";

export default function TodoHistoryRoute() {
  return <TodoListPage initialDate={getKoreanTodayKey()} view="history" />;
}
