import Link from "next/link";

export default function WebviewNotFound() {
  return (
    <div className="webview-content flex w-full flex-1 items-center justify-center bg-white px-5 py-16">
      <div className="w-full max-w-[420px] text-center">
        <p className="text-[13px] font-bold tracking-wide text-[#3182f6]">404</p>
        <h1 className="mt-3 text-[22px] font-bold leading-[1.35] text-[#191f28]">
          페이지를 찾을 수 없습니다
        </h1>
        <p className="mt-3 text-[14.5px] leading-[1.65] text-[#6b7684]">
          주소가 바뀌었거나 삭제된 페이지입니다.
        </p>
        <Link
          href="/webview/home"
          className="mt-7 inline-flex min-h-11 items-center justify-center rounded-xl bg-[#3182f6] px-5 text-[15px] font-semibold text-white"
        >
          홈으로 이동
        </Link>
      </div>
    </div>
  );
}
