"use client";

import { useCallback, useEffect, useState } from "react";

/**
 * 프론트 목업용 로그인 상태.
 * 실제 인증은 없고, 세션 스토리지에만 플래그를 저장해
 * 페이지를 이동해도 헤더 상태가 유지되도록 한다.
 */
const STORAGE_KEY = "rested:mock-logged-in";
const CHANGE_EVENT = "rested:mock-auth-change";

function readLoggedIn() {
  if (typeof window === "undefined") return false;
  return window.sessionStorage.getItem(STORAGE_KEY) === "1";
}

function writeLoggedIn(next: boolean) {
  if (next) {
    window.sessionStorage.setItem(STORAGE_KEY, "1");
  } else {
    window.sessionStorage.removeItem(STORAGE_KEY);
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

export function useMockAuth() {
  // 서버 렌더 결과와 맞추기 위해 항상 false로 시작하고, 마운트 후 동기화한다.
  const [loggedIn, setLoggedIn] = useState(false);

  useEffect(() => {
    const sync = () => setLoggedIn(readLoggedIn());

    sync();
    window.addEventListener(CHANGE_EVENT, sync);
    window.addEventListener("storage", sync);

    return () => {
      window.removeEventListener(CHANGE_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  const logIn = useCallback(() => writeLoggedIn(true), []);
  const logOut = useCallback(() => writeLoggedIn(false), []);

  return { loggedIn, logIn, logOut };
}
