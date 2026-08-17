export type TodoItem = {
  todoId: number;
  title: string;
  description: string;
  date: string;
  dueDate: string | null;
  completed: boolean;
  position: number;
};

export type TodoDraft = Pick<TodoItem, "title" | "description" | "date" | "dueDate">;

export type TodoListResponse = {
  todos: TodoItem[];
};
