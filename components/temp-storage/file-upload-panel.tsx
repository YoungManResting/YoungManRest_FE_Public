"use client";

import { useRef, useState, type ChangeEvent } from "react";
type UploadedFile = {
  id: number;
  file: File;
};

/** 서버 전송 전, 선택한 파일의 메타 정보를 보여 주는 임시 업로드 UI. */
export function FileUploadPanel() {
  const nextFileId = useRef(0);
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);

  const addFiles = (event: ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = Array.from(event.currentTarget.files ?? []);
    event.currentTarget.value = "";

    if (selectedFiles.length === 0) return;

    setUploadedFiles((currentFiles) => [
      ...currentFiles,
      ...selectedFiles.map((file) => ({
        id: ++nextFileId.current,
        file,
      })),
    ]);
  };

  return (
    <section aria-labelledby="upload-file-title">
      <h3 id="upload-file-title" className="text-sm font-semibold text-code-fg">
        업로드 파일
      </h3>
      <p className="mt-1 text-xs leading-5 text-code-faint">
        파일을 선택하면 파일명과 용량을 확인할 수 있습니다.
      </p>
      <input
        id="temp-storage-file-upload"
        type="file"
        multiple
        onChange={addFiles}
        className="sr-only"
      />

      {uploadedFiles.length > 0 ? (
        <ul className="mt-5 overflow-hidden rounded-lg border border-code-border">
          {uploadedFiles.map(({ file, id }, index) => (
            <li
              key={id}
              className={`flex items-center gap-3 px-4 py-3 ${
                index > 0 ? "border-t border-code-border" : ""
              }`}
            >
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-code-fg">
                  {file.name}
                </p>
                <p className="mt-1 text-xs text-code-faint">
                  {formatFileSize(file.size)}
                </p>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <div className="mt-5 flex min-h-40 items-center justify-center rounded-lg border border-dashed border-code-border px-5 text-center text-sm leading-6 text-code-faint">
          업로드할 파일을 선택해 주세요.
        </div>
      )}
    </section>
  );
}

function formatFileSize(sizeInBytes: number) {
  if (sizeInBytes < 1024) return `${sizeInBytes} B`;
  if (sizeInBytes < 1024 * 1024) return `${(sizeInBytes / 1024).toFixed(1)} KB`;

  return `${(sizeInBytes / (1024 * 1024)).toFixed(1)} MB`;
}
