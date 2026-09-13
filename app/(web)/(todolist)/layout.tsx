import type { Metadata } from "next";

import { SiteHeader } from "@/components/layout/site-header";
import { TodoListMobileMenu } from "@/components/todo-list/todo-list-mobile-menu";
import { TodoListWorkspace } from "@/components/todo-list/todo-list-workspace";

export const metadata: Metadata = {
  title: "투두리스트 - 쉬었음.com",
  description: "계획과 마감일을 달력과 목록으로 관리하는 개인 투두리스트입니다.",
};

export default function TodoListLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="flex h-dvh w-full flex-col overflow-hidden bg-white text-[#171719]">
      <SiteHeader leftAction={<TodoListMobileMenu />} />
      <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
        <TodoListWorkspace>{children}</TodoListWorkspace>
      </div>
    </div>
  );
}
