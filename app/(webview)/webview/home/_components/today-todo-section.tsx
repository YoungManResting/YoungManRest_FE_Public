import type { TodoItem } from "@/lib/todo-list/types";

function formatToday(dateKey: string) {
  const [year, month, day] = dateKey.split("-").map(Number);

  return new Intl.DateTimeFormat("ko-KR", {
    month: "long",
    day: "numeric",
    weekday: "short",
  }).format(new Date(Date.UTC(year, month - 1, day, 12)));
}

/** 홈에서 오늘 날짜에 등록된 할 일을 요약해 보여준다. */
export function TodayTodoSection({
  date,
  todos,
}: {
  date: string;
  todos: TodoItem[];
}) {
  return (
    <section aria-labelledby="today-todo-heading" className="rounded-lg bg-[#F2F2F7] px-5 py-5">
      <div className="flex items-center justify-between gap-4">
        <h2 id="today-todo-heading" className="text-[17px] font-bold tracking-[-0.02em] text-[#191f28]">
          오늘 할 일
        </h2>
        <time dateTime={date} className="text-[14px] font-medium tracking-[-0.02em] text-[#6b7684]">
          {formatToday(date)}
        </time>
      </div>

      {todos.length ? (
        <ul className="mt-4 divide-y divide-[#e5e5ea]">
          {todos.map((todo) => (
            <li key={todo.todoId} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
              <span
                aria-label={todo.completed ? "완료됨" : "미완료"}
                className={`inline-flex size-5 shrink-0 items-center justify-center rounded-full border-2 text-[12px] font-bold ${
                  todo.completed
                    ? "border-[#0a84ff] bg-[#0a84ff] text-white"
                    : "border-[#8e8e93] bg-white text-transparent"
                }`}
              >
                ✓
              </span>
              <span
                className={`line-clamp-2 text-[16px] leading-6 tracking-[-0.02em] ${
                  todo.completed ? "text-[#8e8e93] line-through" : "text-[#191f28]"
                }`}
              >
                {todo.title}
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-4 text-[14px] font-medium text-[#6b7684]">오늘 등록된 할 일이 없습니다.</p>
      )}
    </section>
  );
}
