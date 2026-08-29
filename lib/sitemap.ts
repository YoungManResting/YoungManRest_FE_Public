type SitemapEntry = {
  url: string;
  lastModified?: string;
  changeFrequency?: "always" | "hourly" | "daily" | "weekly" | "monthly" | "yearly" | "never";
  priority?: number;
};

function escapeXml(value: string) {
  return value.replace(/[<>&'\"]/g, (character) => {
    const entities: Record<string, string> = {
      "<": "&lt;",
      ">": "&gt;",
      "&": "&amp;",
      "'": "&apos;",
      "\"": "&quot;",
    };

    return entities[character];
  });
}

/** 사이트맵 URL 목록을 XML 응답으로 만든다. */
export function sitemapResponse(entries: SitemapEntry[]) {
  const urls = entries
    .map(
      ({ url, lastModified, changeFrequency, priority }) => `  <url>\n    <loc>${escapeXml(url)}</loc>${
        lastModified ? `\n    <lastmod>${escapeXml(lastModified)}</lastmod>` : ""
      }${
        changeFrequency
          ? `\n    <changefreq>${changeFrequency}</changefreq>`
          : ""
      }${priority !== undefined ? `\n    <priority>${priority}</priority>` : ""}\n  </url>`,
    )
    .join("\n");

  return xmlResponse(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>`,
  );
}

/** 기능별 사이트맵 목록을 담은 루트 인덱스를 XML 응답으로 만든다. */
export function sitemapIndexResponse(urls: string[]) {
  const sitemaps = urls
    .map((url) => `  <sitemap>\n    <loc>${escapeXml(url)}</loc>\n  </sitemap>`)
    .join("\n");

  return xmlResponse(
    `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemaps}\n</sitemapindex>`,
  );
}

function xmlResponse(xml: string) {
  return new Response(xml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
    },
  });
}
