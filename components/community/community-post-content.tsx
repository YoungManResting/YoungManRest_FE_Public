"use client";

import CodeBlockLowlight from "@tiptap/extension-code-block-lowlight";
import Image from "@tiptap/extension-image";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import type { JSONContent } from "@tiptap/core";
import { common, createLowlight } from "lowlight";

const lowlight = createLowlight(common);

/** 저장된 Tiptap JSON 본문을 읽기 전용으로 렌더링한다. */
export function CommunityPostContent({ content }: { content: JSONContent }) {
  const editor = useEditor({
    extensions: [
      StarterKit.configure({ codeBlock: false }),
      Image.configure({
        HTMLAttributes: {
          class: "my-4 h-auto max-w-full rounded-xl",
        },
      }),
      CodeBlockLowlight.configure({
        lowlight,
        defaultLanguage: "plaintext",
      }),
    ],
    content,
    editable: false,
    immediatelyRender: false,
    editorProps: {
      attributes: {
        class:
          "space-y-7 text-[17px] leading-[1.8] tracking-[-0.01em] text-[#333d4b] outline-none [&_p]:my-0 [&_p+p]:mt-7 [&_pre]:my-4 [&_pre]:overflow-x-auto [&_pre]:rounded-xl [&_pre]:bg-[#f2f4f6] [&_pre]:p-4 [&_pre]:font-mono [&_pre]:text-sm [&_pre]:leading-6 [&_pre]:text-[#333d4b]",
      },
    },
  });

  return <EditorContent editor={editor} />;
}
