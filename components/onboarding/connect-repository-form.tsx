"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import {
  disconnectGitHub,
  getAvailableGitHubRepositories,
  selectGitHubRepository,
  startGitHubInstallation,
  type AvailableRepository,
} from "@/lib/auth/api";

type ConnectRepositoryFormProps = {
  errorMessage?: string;
  githubConnected?: boolean;
};

export function ConnectRepositoryForm({
  errorMessage,
  githubConnected = false,
}: ConnectRepositoryFormProps) {
  const router = useRouter();
  const [error, setError] = useState(errorMessage ?? "");
  const [busy, setBusy] = useState(false);
  const [repositories, setRepositories] = useState<AvailableRepository[]>([]);

  const startInstallation = async () => {
    setBusy(true);
    setError("");
    try {
      const onboarding = await startGitHubInstallation("/onboarding/repository");
      window.location.assign(onboarding.installationUrl);
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : "GitHub App 설치를 시작하지 못했습니다.");
      setBusy(false);
    }
  };

  const loadRepositories = async () => {
    setBusy(true);
    setError("");
    try {
      setRepositories(await getAvailableGitHubRepositories());
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : "저장소 목록을 불러오지 못했습니다.");
    } finally {
      setBusy(false);
    }
  };

  const selectRepository = async (repositoryId: number) => {
    setBusy(true);
    setError("");
    try {
      await selectGitHubRepository(repositoryId);
      router.push("/study");
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : "저장소 연결에 실패했습니다.");
      setBusy(false);
    }
  };

  const disconnect = async () => {
    if (!window.confirm("GitHub 연동을 해제할까요?")) return;
    setBusy(true);
    setError("");
    try {
      await disconnectGitHub();
      window.location.reload();
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : "GitHub 연동을 해제하지 못했습니다.");
      setBusy(false);
    }
  };

  return (
    <div className="mt-8">
      <p className="text-[14px] leading-6 text-code-faint">
        {githubConnected
          ? "GitHub App에 접근을 허용한 저장소 중 하나를 선택해 주세요."
          : "GitHub App 설치 화면에서 연결할 저장소에 접근을 허용해 주세요."}
      </p>

      {error && <p role="alert" className="mt-3 text-[12.5px] text-red-400">{error}</p>}

      {githubConnected ? (
        <div className="mt-7 space-y-2">
          {repositories.map((repository) => (
            <button key={repository.id} type="button" onClick={() => void selectRepository(repository.id)} disabled={busy} className="flex h-[52px] w-full items-center justify-between rounded-xl border border-code-border px-5 text-left text-[14px] text-code-fg hover:bg-code-raised disabled:opacity-50">
              <span>{repository.owner}/{repository.name}</span>
              <span className="text-[12px] text-code-faint">{repository.visibility}</span>
            </button>
          ))}
          {repositories.length === 0 && <button type="button" onClick={() => void loadRepositories()} disabled={busy} className="flex h-[52px] w-full items-center justify-center rounded-full bg-accent px-6 text-[15px] font-semibold text-white disabled:bg-accent/40">{busy ? "불러오는 중..." : "저장소 목록 불러오기"}</button>}
          <button
            type="button"
            onClick={() => void disconnect()}
            disabled={busy}
            className="flex h-[48px] w-full items-center justify-center rounded-full border border-code-border px-6 text-[14px] font-semibold text-red-400 transition-colors hover:bg-red-400/10 disabled:opacity-50"
          >
            {busy ? "처리 중..." : "GitHub 연동 해제"}
          </button>
        </div>
      ) : (
        <div className="mt-7">
          <button type="button" onClick={() => void startInstallation()} disabled={busy} className="flex h-[52px] w-full items-center justify-center rounded-full bg-accent px-6 text-[15px] font-semibold text-white transition-colors hover:bg-accent-soft disabled:bg-accent/40">{busy ? "이동 중..." : "저장소 선택"}</button>
        </div>
      )}
    </div>
  );
}
