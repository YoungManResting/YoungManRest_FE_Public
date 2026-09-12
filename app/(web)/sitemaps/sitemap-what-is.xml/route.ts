import { SITE_ORIGIN } from "@/lib/site";

export function GET() {
  return Response.redirect(`${SITE_ORIGIN}/sitemaps/sitemap-what-is-ko.xml`, 301);
}
