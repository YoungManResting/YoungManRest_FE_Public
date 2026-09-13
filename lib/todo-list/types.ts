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

export type TodoGoal = {
  goalId: number;
  title: string;
  description: string;
  completed: boolean;
};

export type TodoGoalDraft = Pick<TodoGoal, "title" | "description">;

export type TodoGoalListResponse = {
  goals: TodoGoal[];
};

export type TodoPageResponse = {
  todos: TodoItem[];
  page: number;
  totalPages: number;
  totalElements: number;
};
