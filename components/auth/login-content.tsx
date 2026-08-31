import { OAuthLoginButtons } from "@/components/auth/oauth-login-buttons";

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

        <div className="mt-8">
          <OAuthLoginButtons mobileAuthQuery={mobileAuthQuery} />
        </div>
      </section>
    </div>
  );
}
