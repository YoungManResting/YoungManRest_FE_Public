import { GithubLoginButton } from "@/components/auth/github-login-button";
import { GoogleAppleLoginButtons } from "@/components/auth/google-apple-login-buttons";

export function LoginContent({
  mobileAuthQuery,
}: {
  mobileAuthQuery?: string;
}) {
  return (
    <div className="webview-content flex flex-1 items-start justify-center px-5 py-8">
      <section className="w-full max-w-[392px] text-center">
        <h1 className="text-[30px] font-normal leading-9">
          로그인 또는 회원가입
        </h1>
        <p className="mt-3 text-[16px] font-normal leading-6 text-[rgba(0,12,30,0.68)]">
          개발자 취준생을 위한 알고리즘 스터디 서비스
        </p>

        <GithubLoginButton mobileAuthQuery={mobileAuthQuery} />
        <GoogleAppleLoginButtons mobileAuthQuery={mobileAuthQuery} />
      </section>
    </div>
  );
}
