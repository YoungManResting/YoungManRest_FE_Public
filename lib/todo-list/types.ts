export type TodoItem = {
  todoId: number;
  title: string;
  description: string;
  date: string | null;
  dueDate: string | null;
  completed: boolean;
  position: number;
};

export type TodoDraft = Pick<TodoItem, "title" | "description" | "date" | "dueDate">;

export type TodoListResponse = {
  todos: TodoItem[];
};

export type TodoPageResponse = {
  todos: TodoItem[];
  page: number;
  totalPages: number;
  totalElements: number;
};
