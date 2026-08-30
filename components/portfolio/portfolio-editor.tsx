"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import StarterKit from "@tiptap/starter-kit";
import { EditorContent, useEditor } from "@tiptap/react";

import { savePortfolio, updatePortfolioVisibility } from "@/lib/portfolio/api";
import type { Portfolio, PortfolioDocument } from "@/lib/portfolio/types";

type SaveState = "saved" | "saving" | "error";

const editorButtonClass = "rounded-md px-3 py-1.5 text-sm font-medium text-[#5f6368] transition hover:bg-[#f3f4f6] hover:text-[#242321]";

export function PortfolioEditor({ initialPortfolio }: { initialPortfolio: Portfolio }) {
  const [title, setTitle] = useState(initialPortfolio.title);
  const [content, setContent] = useState<PortfolioDocument>(initialPortfolio.content);
  const [published, setPublished] = useState(initialPortfolio.published);
  const [saveState, setSaveState] = useState<SaveState>("saved");
  const [dirty, setDirty] = useState(false);
  const [slashMenuOpen, setSlashMenuOpen] = useState(false);
  const versionRef = useRef(0);
  const initialContent = useMemo(() => initialPortfolio.content, [initialPortfolio.content]);
  const editor = useEditor({
    extensions: [StarterKit],
    content: initialContent,
    editorProps: { attributes: { class: "min-h-[420px] outline-none" } },
    immediatelyRender: false,
    onUpdate: ({ editor: nextEditor }) => {
      setContent(nextEditor.getJSON() as PortfolioDocument);
      setSlashMenuOpen(nextEditor.state.selection.$from.parent.textContent === "/");
      versionRef.current += 1;
      setDirty(true);
      setSaveState("saving");
    },
  });

  useEffect(() => {
    if (!dirty) return;

    const version = versionRef.current;
    const timer = window.setTimeout(() => {
      void savePortfolio({ title, content })
        .then((portfolio) => {
          if (version === versionRef.current) {
            setPublished(portfolio.published);
            setSaveState("saved");
            setDirty(false);
          }
        })
        .catch(() => {
          if (version === versionRef.current) setSaveState("error");
        });
    }, 700);

    return () => window.clearTimeout(timer);
  }, [content, dirty, title]);

  async function togglePublished() {
    versionRef.current += 1;
    try {
      const savedPortfolio = await savePortfolio({ title, content });
      const portfolio = await updatePortfolioVisibility(!savedPortfolio.published);
      setPublished(portfolio.published);
      setSaveState("saved");
      setDirty(false);
    } catch {
      setSaveState("error");
    }
  }

  function clearSlashCommand() {
    const selection = editor?.state.selection;
    if (!editor || !selection || editor.state.selection.$from.parent.textContent !== "/") return false;

    editor.chain().focus().deleteRange({ from: selection.from - 1, to: selection.from }).run();
    setSlashMenuOpen(false);
    return true;
  }

  function setHeading() {
    if (!clearSlashCommand()) return;
    editor?.chain().focus().toggleHeading({ level: 2 }).run();
  }

  function setBulletList() {
    if (!clearSlashCommand()) return;
    editor?.chain().focus().toggleBulletList().run();
  }

  function setQuote() {
    if (!clearSlashCommand()) return;
    editor?.chain().focus().toggleBlockquote().run();
  }

  function insertDivider() {
    if (!clearSlashCommand()) return;
    editor?.chain().focus().setHorizontalRule().run();
  }

  return (
    <div className="mx-auto w-full max-w-4xl px-6 py-12 sm:px-10">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-3 text-sm">
        <p className={saveState === "error" ? "text-red-600" : "text-[#6b7280]"} role="status">
          {saveState === "saving" ? "저장 중" : saveState === "error" ? "저장에 실패했습니다" : "자동 저장됨"}
        </p>
        <button className="rounded-full border border-[#d1d5db] px-4 py-2 font-semibold" onClick={togglePublished} type="button">
          {published ? "공개 중" : "비공개"}
        </button>
      </div>
      <input
        className="w-full border-0 bg-transparent text-4xl font-bold tracking-[-0.05em] outline-none placeholder:text-[#9ca3af] sm:text-5xl"
        onChange={(event) => {
          setTitle(event.target.value);
          versionRef.current += 1;
          setDirty(true);
          setSaveState("saving");
        }}
        placeholder="포트폴리오 제목"
        maxLength={120}
        value={title}
      />
      <div className="mt-8 flex flex-wrap gap-2 border-y border-[#e5e7eb] py-3">
        <button className={editorButtonClass} onClick={() => editor?.chain().focus().toggleBold().run()} type="button">굵게</button>
        <button className={editorButtonClass} onClick={() => editor?.chain().focus().toggleHeading({ level: 2 }).run()} type="button">제목</button>
        <button className={editorButtonClass} onClick={() => editor?.chain().focus().toggleBulletList().run()} type="button">목록</button>
        <button className={editorButtonClass} onClick={() => editor?.chain().focus().toggleBlockquote().run()} type="button">인용</button>
      </div>
      <p className="mt-4 text-sm text-[#9ca3af]">새 줄에서 <kbd className="rounded border border-[#e5e7eb] bg-[#f9fafb] px-1.5 py-0.5 font-sans text-xs">/</kbd>를 입력해 블록을 바꿔 보세요.</p>
      {slashMenuOpen ? (
        <div className="mt-3 grid max-w-sm gap-1 rounded-xl border border-[#e5e7eb] bg-white p-2 shadow-lg">
          <button className="rounded-lg px-3 py-2 text-left text-sm hover:bg-[#f3f4f6]" onClick={setHeading} type="button">제목 2 <span className="ml-2 text-[#9ca3af]">구역 제목</span></button>
          <button className="rounded-lg px-3 py-2 text-left text-sm hover:bg-[#f3f4f6]" onClick={setBulletList} type="button">글머리 목록 <span className="ml-2 text-[#9ca3af]">항목 나열</span></button>
          <button className="rounded-lg px-3 py-2 text-left text-sm hover:bg-[#f3f4f6]" onClick={setQuote} type="button">인용 <span className="ml-2 text-[#9ca3af]">강조할 문장</span></button>
          <button className="rounded-lg px-3 py-2 text-left text-sm hover:bg-[#f3f4f6]" onClick={insertDivider} type="button">구분선 <span className="ml-2 text-[#9ca3af]">내용 나누기</span></button>
        </div>
      ) : null}
      <EditorContent className="portfolio-editor mt-8 text-[17px] leading-8 text-[#37352f] [&_.tiptap>p]:my-5 [&_.tiptap>h2]:mb-4 [&_.tiptap>h2]:mt-12 [&_.tiptap>h2]:text-2xl [&_.tiptap>h2]:font-bold [&_.tiptap>ul]:my-5 [&_.tiptap>ul]:list-disc [&_.tiptap>ul]:pl-6 [&_.tiptap>blockquote]:my-6 [&_.tiptap>blockquote]:border-l-4 [&_.tiptap>blockquote]:border-[#0071e3] [&_.tiptap>blockquote]:pl-4 [&_.tiptap>hr]:my-10 [&_.tiptap>hr]:border-[#e5e7eb]" editor={editor} />
    </div>
  );
}
