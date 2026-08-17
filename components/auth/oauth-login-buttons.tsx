import { GithubIcon } from "@/components/ui/icons";

function GoogleIcon() {
  return (
    <svg aria-hidden="true" className="size-5" viewBox="-2.8 -2.8 25.1 25.1">
      <path
        d="M19.6 10.2273C19.6 9.5182 19.5364 8.8364 19.4182 8.1818H10V12.05H15.3818C15.15 13.3 14.4455 14.3591 13.3864 15.0682V17.5773H16.6182C18.5091 15.8364 19.6 13.2727 19.6 10.2273Z"
        fill="#4285F4"
      />
      <path
        d="M10 20C12.7 20 14.9636 19.1045 16.6181 17.5773L13.3863 15.0682C12.4909 15.6682 11.3454 16.0227 10 16.0227C7.3954 16.0227 5.1909 14.2636 4.4045 11.9H1.0636V14.4909C2.7091 17.7591 6.0909 20 10 20Z"
        fill="#34A853"
      />
      <path
        d="M4.4045 11.9C4.2045 11.3 4.0909 10.6591 4.0909 10C4.0909 9.3409 4.2045 8.7 4.4045 8.1V5.5091H1.0636C0.3864 6.8591 0 8.3864 0 10C0 11.6136 0.3864 13.1409 1.0636 14.4909L4.4045 11.9Z"
        fill="#FBBC04"
      />
      <path
        d="M10 3.9773C11.4681 3.9773 12.7863 4.4818 13.8227 5.4727L16.6909 2.6045C14.9591 0.9909 12.6954 0 10 0C6.0909 0 2.7091 2.2409 1.0636 5.5091L4.4045 8.1C5.1909 5.7364 7.3954 3.9773 10 3.9773Z"
        fill="#E94235"
      />
    </svg>
  );
}

function AppleIcon() {
  return (
    <svg aria-hidden="true" className="size-5" viewBox="-0.4 1.15 17.5 17.5">
      <path
        d="M13.7 10.6c0-2.1 1.7-3.1 1.8-3.2-1-1.5-2.6-1.7-3.1-1.7-1.3-.1-2.6.8-3.2.8-.7 0-1.7-.8-2.8-.7-1.4 0-2.8.8-3.5 2.1-1.5 2.6-.4 6.4 1.1 8.5.7 1 1.6 2.2 2.7 2.1 1.1 0 1.5-.7 2.8-.7s1.7.7 2.8.7c1.2 0 1.9-1 2.6-2.1.8-1.2 1.2-2.3 1.2-2.4 0 0-2.4-.9-2.4-3.4ZM11.5 4.3c.6-.7 1-1.7.9-2.7-.9 0-1.9.6-2.5 1.3-.6.6-1 1.7-.9 2.6 1 .1 1.9-.5 2.5-1.2Z"
        fill="currentColor"
      />
    </svg>
  );
}

const buttonClassName =
  "flex h-[52px] w-full items-center justify-center gap-2.5 rounded-full border border-slate-200 bg-white px-6 text-[16px] font-semibold leading-6 text-slate-900 transition-colors duration-200 ease-out hover:bg-slate-50";

const githubButtonClassName =
  "flex h-[52px] w-full items-center justify-center gap-2.5 rounded-full border-0 bg-accent px-6 text-[16px] font-semibold leading-6 text-white transition-colors duration-200 ease-out hover:bg-accent-soft";

type Provider = "github" | "google" | "apple";

export function OAuthLoginButtons({ mobileAuthQuery }: { mobileAuthQuery?: string }) {
  const authorizationUrl = (provider: Provider) =>
    mobileAuthQuery
      ? `/api/mobile/auth/oauth2/authorization/${provider}?${mobileAuthQuery}`
      : `/oauth2/authorization/${provider}`;

  return (
    <>
      <a href={authorizationUrl("github")} className={githubButtonClassName}>
        <GithubIcon className="size-5" />
        GitHub로 계속하기
      </a>

      <div
        className="mt-5 flex items-center gap-3 text-slate-400 before:h-px before:flex-1 before:bg-slate-200 after:h-px after:flex-1 after:bg-slate-200"
        role="separator"
        aria-label="or"
      >
        <span className="text-[13px] font-medium leading-5">or</span>
      </div>

      <div className="mt-5 flex flex-col gap-3">
        <a href={authorizationUrl("google")} className={buttonClassName}>
          <GoogleIcon />
          Google로 계속하기
        </a>

        <a href={authorizationUrl("apple")} className={buttonClassName}>
          <AppleIcon />
          Apple로 계속하기
        </a>
      </div>
    </>
  );
}
