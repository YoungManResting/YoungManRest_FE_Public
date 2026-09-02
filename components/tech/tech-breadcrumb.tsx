import { ChevronRight } from "lucide-react";
import Link from "next/link";

export function TechBreadcrumb() {
  return (
    <nav aria-label="Breadcrumb" className="mb-8">
      <ol className="m-0 flex list-none items-center p-0 text-base">
        <li className="inline-flex items-center">
          <Link
            href="/"
            className="text-[rgba(3,24,50,0.56)] no-underline transition-colors hover:text-[#3182f6]"
          >
            &#54856;
          </Link>
          <ChevronRight
            aria-hidden="true"
            className="mx-1 size-4 text-[rgba(3,24,50,0.36)]"
          />
        </li>
        <li>
          <span aria-current="page" className="text-[#1a1f29]">
            &#44592;&#49696;
          </span>
        </li>
      </ol>
    </nav>
  );
}
