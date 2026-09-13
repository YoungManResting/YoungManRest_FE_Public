import { csrfHeader, request } from "@/lib/api-client";
import type { TodoDraft, TodoGoal, TodoGoalDraft, TodoItem } from "@/lib/todo-list/types";

export async function createTodo(input: TodoDraft) {
  return request<TodoItem>("/api/todos", {
    method: "POST",
    headers: { ...(await csrfHeader()), "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
}

export async function createTodoGoal(input: TodoGoalDraft) {
  return request<TodoGoal>("/api/todo-goals", {
    method: "POST",
    headers: { ...(await csrfHeader()), "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
}

export async function updateTodo(todoId: number, input: TodoDraft) {
  return request<TodoItem>(`/api/todos/${todoId}`, {
    method: "PATCH",
    headers: { ...(await csrfHeader()), "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
}

export async function updateTodoCompletion(todoId: number, completed: boolean) {
  return request<TodoItem>(`/api/todos/${todoId}/completion`, {
    method: "PATCH",
    headers: { ...(await csrfHeader()), "Content-Type": "application/json" },
    body: JSON.stringify({ completed }),
  });
}

export async function updateTodoGoalCompletion(goalId: number, completed: boolean) {
  return request<TodoGoal>(`/api/todo-goals/${goalId}/completion`, {
    method: "PATCH",
    headers: { ...(await csrfHeader()), "Content-Type": "application/json" },
    body: JSON.stringify({ completed }),
  });
}

export async function deleteTodo(todoId: number) {
  return request<void>(`/api/todos/${todoId}`, {
    method: "DELETE",
    headers: await csrfHeader(),
  });
}

export async function updateTodoOrder(items: TodoItem[]) {
  return request<void>("/api/todos/order", {
    method: "PUT",
    headers: { ...(await csrfHeader()), "Content-Type": "application/json" },
    body: JSON.stringify({
      items: items.map(({ todoId, date, position }) => ({ todoId, date, position })),
    }),
  });
}
