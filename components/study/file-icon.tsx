import { File } from "lucide-react";

import { JavaIcon, PythonIcon } from "@/components/icons";

import type { FileKind } from "./data";

/** 탐색기·탭에서 쓰는 파일 종류 아이콘. */
export function FileKindIcon({
  kind,
  className = "size-4",
}: {
  kind: FileKind;
  className?: string;
}) {
  if (kind === "java") return <JavaIcon className={className} />;
  if (kind === "py") return <PythonIcon className={className} />;

  return (
    <File className={className} strokeWidth={1.5} color="#8f9bff" aria-hidden />
  );
}
