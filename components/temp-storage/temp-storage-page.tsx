"use client";

import { useEffect, useState } from "react";
import { ChevronDown, Clock3, Database, Download, Upload } from "lucide-react";

import { Modal } from "@/components/ui/modal";
import { FileUploadPanel } from "@/components/temp-storage/file-upload-panel";
import {
  PASSWORD_LENGTH,
  PasswordKeypad,
  PasswordKeypadSubmitButton,
} from "@/components/ui/password-keypad";

const STORAGE_COUNT = 20;
const TIMED_STORAGE_COUNT = 5;
const MAX_STORAGE_DURATION_SECONDS = 10 * 60;
const INITIAL_TIMED_STORAGE_REMAINING_SECONDS = [
  MAX_STORAGE_DURATION_SECONDS,
  9 * 60,
  8 * 60,
  7 * 60,
  5 * 60,
];
const MOCK_FILES = [
  { name: "업로드_파일.pdf", size: "2.4 MB" },
  { name: "프로젝트_기획서.docx", size: "1.8 MB" },
  { name: "디자인_시안.zip", size: "8.6 MB" },
  { name: "회의록.txt", size: "24 KB" },
];
const FAQS = [
  {
    question: "임시 보관함 이용은 무료인가요?",
    answer:
      "네, 임시 보관함은 무료로 이용할 수 있습니다. 별도의 결제나 이용권 없이 파일을 보관하고 전달해 보세요.",
  },
  {
    question: "임시 보관함은 어떻게 사용하나요?",
    answer:
      "보관함을 선택한 뒤 비밀번호를 입력하면 파일을 확인할 수 있습니다. 비밀번호는 파일을 보관할 때 설정한 번호를 입력해 주세요.",
  },
  {
    question: "파일을 받으려면 무엇이 필요한가요?",
    answer:
      "파일을 보관한 사람에게 보관함 번호와 비밀번호를 받아야 합니다. 두 정보를 입력하면 보관된 파일을 확인하고 내려받을 수 있습니다.",
  },
  {
    question: "파일은 언제까지 보관되나요?",
    answer:
      "업로드한 파일은 영구 보존되지 않습니다. 10분이 지나거나 파일을 찾아가면 자동으로 제거되니, 중요한 파일은 미리 내려받아 주세요.",
  },
  {
    question: "보관함 비밀번호를 잊어버렸어요.",
    answer:
      "보안을 위해 설정한 비밀번호는 확인하거나 재설정할 수 없습니다. 파일을 올린 사람에게 비밀번호를 다시 확인해 주세요.",
  },
  {
    question: "파일을 안전하게 공유하려면 어떻게 해야 하나요?",
    answer:
      "보관함 번호와 비밀번호는 서로 다른 연락 수단으로 전달해 주세요. 비밀번호는 파일을 받을 사람에게만 공유하는 것이 안전합니다.",
  },
] as const;

export function TempStoragePage() {
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
  const [password, setPassword] = useState("");
  const [hasEntered, setHasEntered] = useState(false);
  const [isActiveStorage, setIsActiveStorage] = useState(false);
  const [remainingSeconds, setRemainingSeconds] = useState(() => [
    ...INITIAL_TIMED_STORAGE_REMAINING_SECONDS,
  ]);

  useEffect(() => {
    const intervalId = window.setInterval(() => {
      setRemainingSeconds((current) =>
        current.map((seconds) => Math.max(seconds - 1, 0)),
      );
    }, 1_000);

    return () => window.clearInterval(intervalId);
  }, []);

  const closePasswordModal = () => {
    setIsPasswordModalOpen(false);
    setPassword("");
    setHasEntered(false);
  };

  const openStorage = (timed: boolean) => {
    setIsActiveStorage(timed);
    setPassword("");
    setHasEntered(false);
    setIsPasswordModalOpen(true);
  };

  return (
    <>
      <section className="mx-auto w-full max-w-[900px] py-10 sm:py-14">
        <h1 className="text-2xl font-bold tracking-[-0.03em] text-[#171717]">
          임시 보관함
        </h1>
        <p className="mt-2 text-sm text-[#737373]">
          입장할 보관함을 선택해주세요.
        </p>

        <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-5">
          {Array.from({ length: STORAGE_COUNT }, (_, index) => {
            const timed = index < TIMED_STORAGE_COUNT;
            const seconds = timed ? remainingSeconds[index] : 0;

            return (
              <StorageCard
                key={index}
                storageNumber={index + 1}
                remainingProgress={
                  timed
                    ? (seconds / MAX_STORAGE_DURATION_SECONDS) * 100
                    : 0
                }
                maximumSeconds={MAX_STORAGE_DURATION_SECONDS}
                remainingSeconds={seconds}
                remainingTime={formatRemainingTime(seconds)}
                timed={timed}
                onClick={() => openStorage(timed)}
              />
            );
          })}
        </div>
      </section>

      <section
        aria-labelledby="temp-storage-faq-title"
        className="border-t border-[#f0f0f0] px-5 py-20 sm:px-8 sm:py-24"
      >
        <div className="mx-auto w-full max-w-[900px]">
          <h2
            id="temp-storage-faq-title"
            className="text-3xl font-bold tracking-[-0.04em] text-[#171717] sm:text-4xl"
          >
            자주 묻는 질문 (FAQ)
          </h2>

          <div className="mt-9 divide-y divide-[#e5e5e5]">
            {FAQS.map(({ answer, question }) => (
              <details key={question} className="group">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 text-left text-[15px] font-semibold tracking-[-0.02em] text-[#262626] marker:content-none hover:text-[#3182f6] group-open:text-[#3182f6] sm:text-base">
                  <span>{question}</span>
                  <ChevronDown
                    aria-hidden="true"
                    className="size-5 shrink-0 text-[#a3a3a3] transition-transform duration-200 group-open:rotate-180 group-open:text-[#3182f6]"
                  />
                </summary>
                <p className="max-w-[720px] pb-5 text-sm leading-6 tracking-[-0.01em] text-[#737373] sm:text-[15px]">
                  {answer}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <Modal
        open={isPasswordModalOpen}
        onClose={closePasswordModal}
        title="보관함"
        widthClassName="max-w-[400px]"
        heightClassName="h-[640px]"
        mainClassName="[@media(max-height:600px)]:py-3"
        footer={
          !hasEntered ? (
            <div className="min-h-[52px]">
              <PasswordKeypadSubmitButton
                disabled={password.length !== PASSWORD_LENGTH}
                onClick={() => setHasEntered(true)}
              />
            </div>
          ) : !isActiveStorage ? (
            <label
              htmlFor="temp-storage-file-upload"
              className="inline-flex min-h-[52px] w-full cursor-pointer items-center justify-center gap-2 rounded-full border-0 bg-[#0071e3] px-7 text-[17px] font-semibold leading-none tracking-[-0.01em] text-white shadow-[0_1px_2px_rgba(0,0,0,0.18),0_10px_30px_-14px_rgba(0,113,227,0.8)] transition-[background-color,transform] duration-200 ease-out hover:bg-[#0077ed] active:scale-[0.985] focus-within:outline-2 focus-within:outline-offset-4 focus-within:outline-[#0071e3]"
            >
              <Upload className="size-5" aria-hidden="true" />
              파일 업로드
            </label>
          ) : (
            <div className="min-h-[52px]" />
          )
        }
      >
        {hasEntered && isActiveStorage ? (
          <div className="overflow-hidden rounded-lg border border-code-border">
            <div className="flex justify-end border-b border-code-border px-4 py-2">
              <button
                type="button"
                aria-label="파일 모두 다운로드"
                className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md px-2 text-xs font-medium text-code-faint transition-colors hover:bg-code-hover hover:text-code-fg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-code-fg"
              >
                모두 다운로드
                <Download className="size-4" aria-hidden="true" />
              </button>
            </div>
            {MOCK_FILES.map((file, index) => (
              <div
                key={file.name}
                className={`flex items-center gap-3 px-4 py-3 ${
                  index > 0 ? "border-t border-code-border" : ""
                }`}
              >
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-code-fg">
                    {file.name}
                  </p>
                  <p className="mt-1 text-xs text-code-faint">{file.size}</p>
                </div>
                <button
                  type="button"
                  aria-label={`${file.name} 다운로드`}
                  className="flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-md text-code-faint transition-colors hover:bg-code-hover hover:text-code-fg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-code-fg"
                >
                  <Download className="size-4" aria-hidden="true" />
                </button>
              </div>
            ))}
          </div>
        ) : hasEntered ? (
          <FileUploadPanel />
        ) : (
          <PasswordKeypad className="mx-auto" value={password} onChange={setPassword} />
        )}
      </Modal>
    </>
  );
}

function StorageCard({
  storageNumber,
  maximumSeconds,
  remainingProgress,
  remainingSeconds,
  remainingTime,
  timed,
  onClick,
}: Readonly<{
  storageNumber: number;
  maximumSeconds: number;
  remainingProgress: number;
  remainingSeconds: number;
  remainingTime: string;
  timed: boolean;
  onClick: () => void;
}>) {
  return (
    <article
      className={`relative flex aspect-square flex-col items-center justify-center rounded-xl bg-white text-[#525252] ${
        timed ? "" : "border border-[#e5e5e5] hover:border-[#a3a3a3]"
      }`}
    >
      {timed && (
        <StorageCountdown
          remainingProgress={remainingProgress}
          maximumSeconds={maximumSeconds}
          remainingSeconds={remainingSeconds}
          remainingTime={remainingTime}
          storageNumber={storageNumber}
        />
      )}
      <Database
        className="relative z-10 size-7"
        strokeWidth={1.6}
        aria-hidden="true"
      />
      <span className="relative z-10 mt-3 text-sm font-medium">
        보관함 {storageNumber}
      </span>
      <button
        type="button"
        onClick={onClick}
        className="absolute bottom-3 left-1/2 z-10 inline-flex h-8 w-24 -translate-x-1/2 cursor-pointer items-center justify-center rounded-full bg-[#0071e3] text-xs font-semibold text-white transition-[background-color,transform] duration-200 hover:bg-[#0077ed] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0071e3]"
      >
        열기
      </button>
    </article>
  );
}

function StorageCountdown({
  remainingProgress,
  maximumSeconds,
  remainingSeconds,
  remainingTime,
  storageNumber,
}: Readonly<{
  remainingProgress: number;
  maximumSeconds: number;
  remainingSeconds: number;
  remainingTime: string;
  storageNumber: number;
}>) {
  return (
    <>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-xl"
        style={{
          background: `conic-gradient(from 315deg, #3182f6 0% ${remainingProgress}%, #e5e5e5 ${remainingProgress}% 100%)`,
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-[3px] rounded-[9px] bg-white"
      />
      <span
        className="absolute left-3 top-3 z-10 inline-flex items-center gap-1.5 text-xs font-medium tabular-nums text-[#737373]"
        role="progressbar"
        aria-label={`보관함 ${storageNumber} 남은 시간`}
        aria-valuemin={0}
        aria-valuemax={maximumSeconds}
        aria-valuenow={remainingSeconds}
        aria-valuetext={remainingTime}
      >
        <Clock3 className="size-3.5" aria-hidden="true" />
        <span>남은 시간</span>
        <time dateTime={`PT${remainingSeconds}S`}>{remainingTime}</time>
      </span>
    </>
  );
}

function formatRemainingTime(remainingSeconds: number) {
  const minutes = Math.floor(remainingSeconds / 60);
  const seconds = remainingSeconds % 60;

  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}
