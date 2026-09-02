import Link from "next/link";
import type { Metadata } from "next";

import { getTechArticleSlugs } from "@/lib/tech/articles";

export const metadata: Metadata = {
  title: "IT \uAE30\uC220 \uBE14\uB85C\uADF8 - \uC26C\uC5C8\uC74C.com",
};

export default async function TechPage() {
  const [slug] = await getTechArticleSlugs();

  return (
    <div className="min-h-full bg-white">
      {slug ? <Link href={`/tech/${encodeURIComponent(slug)}`}>&#51077;&#51109;</Link> : null}
    </div>
  );
}
