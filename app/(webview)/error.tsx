"use client";

export default function WebviewError({ retry }: { retry: () => void }) {
  return (
    <div className="webview-content flex w-full flex-1 items-center justify-center bg-white px-5 py-16">
      <div className="w-full max-w-[420px] text-center">
        <h1 className="text-[22px] font-bold leading-[1.35] text-[#191f28]">
          문제가 발생했습니다
        </h1>
        <p className="mt-3 text-[14.5px] leading-[1.65] text-[#6b7684]">
          일시적인 오류로 화면을 표시하지 못했습니다. 잠시 후 다시 시도해
          주세요.
        </p>
        <button
          type="button"
          onClick={() => retry()}
          className="mt-7 inline-flex min-h-11 cursor-pointer items-center justify-center rounded-xl border-0 bg-[#3182f6] px-5 text-[15px] font-semibold text-white"
        >
          다시 시도
        </button>
      </div>
    </div>
  );
}
