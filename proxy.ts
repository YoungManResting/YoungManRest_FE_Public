import { NextResponse, type NextRequest } from "next/server";
import { isTranslatedLocale } from "@/lib/what-is/locales";

export function proxy(request: NextRequest) {
  const [, root, segment] = request.nextUrl.pathname.split("/");
  const locale = root === "what-is" && segment && isTranslatedLocale(segment) ? segment : "ko";
  const headers = new Headers(request.headers);
  headers.set("x-what-is-locale", locale);
  return NextResponse.next({ request: { headers } });
}

export const config = {
  matcher: ["/((?!api|oauth2|_next|health|.*\\..*).*)"],
};
