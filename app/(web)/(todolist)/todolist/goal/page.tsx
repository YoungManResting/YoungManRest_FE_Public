import { redirect } from "next/navigation";

import { TodoGoalPage } from "@/components/todo-list/todo-goal-page";
import { getSessionTodoGoals, getSessionUser } from "@/lib/session";

export default async function TodoGoalRoute() {
  const user = await getSessionUser();
  if (!user?.authenticated) redirect("/login");

  const { goals } = await getSessionTodoGoals();
  return <TodoGoalPage initialGoals={goals} />;
}
