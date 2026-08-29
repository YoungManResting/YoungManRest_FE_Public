"use client";

import CodeBlockLowlight from "@tiptap/extension-code-block-lowlight";
import Image from "@tiptap/extension-image";
import {
  EditorContent,
  NodeViewContent,
  NodeViewWrapper,
  ReactNodeViewRenderer,
  type ReactNodeViewProps,
  useEditor,
} from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { common, createLowlight } from "lowlight";
import { useRef, useState } from "react";
import type { JSONContent } from "@tiptap/core";

const lowlight = createLowlight(common);
const MAX_INITIAL_IMAGE_WIDTH = 640;
const MAX_INITIAL_IMAGE_HEIGHT = 400;

function getInitialImageSize(width: number, height: number) {
  const scale = Math.min(
    1,
    MAX_INITIAL_IMAGE_WIDTH / width,
    MAX_INITIAL_IMAGE_HEIGHT / height,
  );

  return {
    width: Math.round(width * scale),
    height: Math.round(height * scale),
  };
}

function CommunityCodeBlock({ deleteNode }: ReactNodeViewProps) {
  return (
    <NodeViewWrapper
      className="my-4 overflow-hidden rounded-xl bg-[#f2f4f6] text-[#333d4b]"
    >
      <div className="flex h-8 items-center justify-end px-2">
        <button
          type="button"
          contentEditable={false}
          aria-label="코드 블록 제거"
          title="코드 블록 제거"
          onClick={deleteNode}
          className="inline-flex size-7 cursor-pointer items-center justify-center rounded-md border-0 bg-black/5 text-lg leading-none text-[#4e5968] transition-colors hover:bg-black/10 focus-visible:outline-none"
        >
          ×
        </button>
      </div>
      <pre className="!m-0 overflow-x-auto bg-transparent px-4 pb-4 pt-2 font-mono text-sm leading-6 text-inherit">
        <NodeViewContent<"code"> as="code" className="block min-h-6 outline-none" />
      </pre>
    </NodeViewWrapper>
  );
}

const CommunityCodeBlockLowlight = CodeBlockLowlight.extend({
  addNodeView() {
    return ReactNodeViewRenderer(CommunityCodeBlock);
  },
});

const CommunityImage = Image.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      attachmentId: {
        default: null,
        renderHTML: () => ({}),
      },
    };
  },
});

/** 이미지와 코드 블록을 지원하는 커뮤니티 게시글 본문 에디터. */
export function CommunityWriteEditor({
  onChange,
  onUploadImage,
}: {
  onChange: (content: JSONContent) => void;
  onUploadImage: (file: File) => Promise<{ attachmentId: number; url: string }>;
}) {
  const imageInputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);
  const editor = useEditor({
    extensions: [
      StarterKit.configure({ codeBlock: false }),
      CommunityImage.configure({
        allowBase64: true,
        resize: {
          enabled: true,
          directions: ["top-right"],
          minWidth: 80,
          minHeight: 80,
          alwaysPreserveAspectRatio: true,
        },
        HTMLAttributes: {
          class: "my-4 h-auto max-w-full rounded-xl",
        },
      }),
      CommunityCodeBlockLowlight.configure({
        lowlight,
        defaultLanguage: "plaintext",
        enableTabIndentation: true,
      }),
    ],
    immediatelyRender: false,
    onUpdate: ({ editor: updatedEditor }) => onChange(updatedEditor.getJSON()),
    editorProps: {
      attributes: {
        class:
          "px-4 py-3 text-[16px] leading-7 text-[#333d4b] outline-none [&_p]:my-0 [&_p+p]:mt-3 [&_pre]:my-4 [&_pre]:overflow-x-auto [&_pre]:rounded-xl [&_pre]:bg-[#f2f4f6] [&_pre]:p-4 [&_pre]:font-mono [&_pre]:text-sm [&_pre]:leading-6 [&_pre]:text-[#333d4b]",
      },
    },
  });

  const handleImageChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file || !editor) return;

    setIsUploading(true);
    try {
      const uploadedImage = await onUploadImage(file);
      const image = new window.Image();
      image.onload = () => {
        const { width, height } = getInitialImageSize(
          image.naturalWidth,
          image.naturalHeight,
        );

        editor
          .chain()
          .focus()
          .insertContent([
            {
              type: "image",
              attrs: {
                src: uploadedImage.url,
                alt: file.name,
                width,
                height,
                attachmentId: uploadedImage.attachmentId,
              },
            },
            { type: "paragraph" },
          ])
          .run();
      };
      image.src = uploadedImage.url;
    } catch (error) {
      window.alert(error instanceof Error ? error.message : "이미지 첨부에 실패했습니다.");
    } finally {
      setIsUploading(false);
    }
    event.target.value = "";
  };

  const insertCodeBlock = () => {
    if (!editor) return;

    editor.chain().focus().splitBlock().setCodeBlock().run();
  };

  return (
    <div>
      <div className="mb-2 flex items-center justify-between gap-3">
        <label className="text-sm font-semibold text-[#333d4b]">본문</label>
        <div className="flex items-center gap-2">
          <input
            ref={imageInputRef}
            type="file"
            accept="image/*"
            onChange={handleImageChange}
            disabled={isUploading}
            className="sr-only"
          />
          <button
            type="button"
            onClick={() => imageInputRef.current?.click()}
            disabled={isUploading}
            className="inline-flex h-8 cursor-pointer items-center justify-center rounded-lg bg-[#f2f4f6] px-3 text-sm font-semibold text-[#4e5968] transition-colors hover:bg-[#e5e8eb] focus-visible:outline-none"
          >
            {isUploading ? "업로드 중" : "이미지 첨부"}
          </button>
          <button
            type="button"
            onClick={insertCodeBlock}
            className="inline-flex h-8 cursor-pointer items-center justify-center rounded-lg bg-[#f2f4f6] px-3 text-sm font-semibold text-[#4e5968] transition-colors hover:bg-[#e5e8eb] focus-visible:outline-none"
          >
            코드 블록
          </button>
        </div>
      </div>

      <div
        onClick={(event) => {
          if (event.target !== event.currentTarget) return;

          editor?.commands.focus("end");
        }}
        className="min-h-[400px] cursor-text overflow-hidden rounded-xl border border-[#e5e8eb] bg-white"
      >
        <EditorContent editor={editor} />
      </div>
    </div>
  );
}
