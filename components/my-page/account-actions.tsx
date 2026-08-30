"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import {
  MyPageItem,
  MyPageSection,
} from "@/components/my-page/my-page-section";
import { Modal } from "@/components/ui/modal";
import { logOut } from "@/lib/auth/api";

type ReactNativeWebViewBridge = {
  postMessage: (message: string) => void;
};

type WindowWithReactNativeWebView = Window & {
  ReactNativeWebView?: ReactNativeWebViewBridge;
};

export function LogOutItem({ redirectHref = "/" }: { redirectHref?: string }) {
  const router = useRouter();
  const [loggingOut, setLoggingOut] = useState(false);

  const handleLogOut = async () => {
    setLoggingOut(true);

    try {
      await logOut();
      const nativeWebView = (window as WindowWithReactNativeWebView)
        .ReactNativeWebView;
      if (nativeWebView) {
        nativeWebView.postMessage(JSON.stringify({ type: "logout" }));
        return;
      }
      router.replace(redirectHref);
    } finally {
      setLoggingOut(false);
    }
  };

  return (
    <MyPageItem
      title={loggingOut ? "로그아웃 중" : "로그아웃"}
      onClick={handleLogOut}
      disabled={loggingOut}
    />
  );
}

export function WithdrawSection({
  nickname,
  redirectHref = "/",
}: {
  nickname: string | null;
  redirectHref?: string;
}) {
  const router = useRouter();
  const [confirmOpen, setConfirmOpen] = useState(false);

  /** 목업이라 서버 호출 없이 세션만 지우고 랜딩으로 돌려보낸다. */
  const withdraw = async () => {
    setConfirmOpen(false);
    await logOut();
    router.push(redirectHref);
  };

  return (
    <>
      <MyPageSection title="계정 관리">
        <MyPageItem
          title="탈퇴하기"
          onClick={() => setConfirmOpen(true)}
          danger
        />
      </MyPageSection>

      <Modal
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        title="회원 탈퇴"
        description="정말 탈퇴하시겠어요? 이 작업은 되돌릴 수 없습니다."
        widthClassName="max-w-md"
        footer={
          <button
            type="button"
            onClick={withdraw}
            className="ml-auto flex h-9 items-center rounded-full bg-red-500 px-5 text-[13px] font-semibold text-white transition-colors hover:bg-red-400"
          >
            탈퇴하기
          </button>
        }
      >
        <ul className="space-y-2 text-[13px] leading-6 text-code-dim">
          <li>· 닉네임 {nickname ?? ""} 계정이 삭제됩니다.</li>
          <li>· 참여 중인 스터디에서 자동으로 나가게 됩니다.</li>
          <li>· 작성한 코드와 리뷰는 복구할 수 없습니다.</li>
        </ul>
      </Modal>
    </>
  );
}
