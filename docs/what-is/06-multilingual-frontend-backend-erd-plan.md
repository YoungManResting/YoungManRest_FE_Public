# What Is Multilingual Frontend, Backend, and ERD Plan

Last updated: 2026-09-12

## 1. Goal

Extend the existing Korean What Is publishing system to the following locales without changing the existing Korean public URLs or Korean content:

- English (`en`)
- German (`de`)
- Japanese (`ja`)
- French (`fr`)
- Spanish (`es`)
- Dutch (`nl`)
- Brazilian Portuguese (`pt-br`)
- Italian (`it`)
- Polish (`pl`)
- Traditional Chinese for Taiwan (`zh-tw`)

The public URL contract is:

```text
/what-is                         Korean index
/what-is/{koreanSlug}            Korean article
/what-is/{language}              Localized index
/what-is/{language}/{slug}       Localized article
```

The translation dependency is fixed:

```text
Published Korean article
  -> English translation and publication
    -> translations and publications for the other nine locales
```

The English publication is the only pivot for `de`, `ja`, `fr`, `es`, `nl`, `pt-br`, `it`, `pl`, and `zh-tw`. Those translations must never be generated directly from Korean.

## 2. Fixed Decisions

1. The existing Korean index, article URLs, slugs, and content remain unchanged.
2. Korean remains the source content stored in `what_is_article`.
3. English is translated from the published Korean article.
4. The remaining nine locales are translated from the successfully published English translation.
5. The nine downstream translations may run in parallel only after the English structured result is safely published.
6. Every locale has a dedicated sitemap named `sitemap-what-is-{language}.xml`.
7. A localized page uses a self-referencing canonical. It does not canonicalize to Korean or English.
8. Published variants of the same article are connected with reciprocal `hreflang` links.
9. An unpublished, failed, deleted, or incomplete translation is not returned by the public API, linked with `hreflang`, or included in a sitemap.
10. Translation output is stored in PostgreSQL. Runtime files are not a content source or fallback.
11. A failed regeneration does not remove the last successfully published localized page.
12. Localized slugs become immutable after first publication. A later slug change requires a permanent redirect from the former URL.

## 3. Locale Registry

The application must use one shared, immutable locale registry rather than duplicating locale checks in routes, metadata, API clients, and sitemap handlers.

| URL language | BCP 47 / `hreflang` | Open Graph locale | Translation source |
| --- | --- | --- | --- |
| `ko` | `ko` | `ko_KR` | Original article |
| `en` | `en` | `en_US` | Korean article |
| `de` | `de` | `de_DE` | English translation |
| `ja` | `ja` | `ja_JP` | English translation |
| `fr` | `fr` | `fr_FR` | English translation |
| `es` | `es` | `es_ES` | English translation |
| `nl` | `nl` | `nl_NL` | English translation |
| `pt-br` | `pt-BR` | `pt_BR` | English translation |
| `it` | `it` | `it_IT` | English translation |
| `pl` | `pl` | `pl_PL` | English translation |
| `zh-tw` | `zh-TW` | `zh_TW` | English translation |

`ko` is used in metadata and the Korean sitemap name, but it is not inserted into Korean page URLs.

The URL language codes `en`, `de`, `ja`, `fr`, `es`, `nl`, `pt-br`, `it`, `pl`, and `zh-tw` are reserved. The Korean slug generator and validator must reject an exact match with any reserved language code so `/what-is/{segment}` remains unambiguous.

## 4. Publication and Translation Workflow

### 4.1 Initial publication

1. The existing Korean workflow researches, generates, validates, and publishes an article in `what_is_article`.
2. The Korean publication increments `what_is_article.content_version`.
3. The server creates or schedules the `en` translation for that exact Korean content version.
4. The English translator receives the published Korean title, body, metadata, keywords, FAQs, and verified sources.
5. The English result's structured storage contract is checked and it is atomically published into `what_is_article_translation`.
6. Publishing English increments the English translation's `content_version`.
7. The server creates or schedules one translation for each of the remaining nine locales, using the published English record and its exact content version.
8. Each downstream translation is independently published. One locale failing must not block successful locales.

### 4.2 Regeneration after a Korean update

1. The currently published Korean and localized pages remain available while regeneration is running.
2. A material Korean content update increments the Korean `content_version` and queues a new English translation.
3. Existing downstream translations continue to serve their last published content until the replacement English version succeeds.
4. When the new English version is published, all downstream translations whose `source_content_version` is older are queued from that new English version.
5. Each downstream page is replaced atomically only after its new structured output can be stored safely.
6. If English fails, no downstream regeneration starts because there is no new valid pivot.

### 4.3 Failure behavior

- A stale background result must be discarded if its source version no longer matches the current source version.
- Provider polling retries transient retrieval errors without creating a duplicate translation request.
- A failed translation remains internal and is scheduled again when its source article is published again.
- Translation status, retry controls, and translation errors are not exposed in the administrator UI or administrator API.

### 4.4 Translation quality contract

The translation step is localization, not literal sentence substitution. Structured output must contain:

- a natural localized title;
- a localized, search-intent-oriented slug;
- localized article Markdown with the same factual boundaries as the source;
- localized `metaTitle`, `metaDescription`, and primary keywords;
- localized FAQs with preserved citation relationships;
- no invented facts, unsupported claims, raw URLs, or new unverified sources.

Product names, API names, command names, code, and established technical terms should remain unchanged where that is normal for the target language. This is a prompt-level quality instruction, not a post-translation equivalence gate. The server does not compare code blocks, citation counts, headings, FAQ counts, text length, or writing system with the source.

## 5. ERD

```mermaid
erDiagram
    USERS ||--o{ WHAT_IS_ARTICLE : creates
    WHAT_IS_ARTICLE ||--o{ WHAT_IS_ARTICLE_TRANSLATION : has
    WHAT_IS_ARTICLE_TRANSLATION ||--o{ WHAT_IS_ARTICLE_TRANSLATION : English_pivot_for

    USERS {
        bigint user_id PK
    }

    WHAT_IS_ARTICLE {
        bigint id PK
        bigint created_by_user_id FK
        varchar topic
        varchar status
        varchar title
        varchar slug UK
        text article_markdown
        varchar meta_title
        varchar meta_description
        jsonb primary_keywords
        jsonb faqs
        jsonb sources
        integer content_version
        timestamptz published_at
        timestamptz created_at
        timestamptz updated_at
        timestamptz deleted_at
    }

    WHAT_IS_ARTICLE_TRANSLATION {
        bigint id PK
        bigint article_id FK
        bigint source_translation_id FK
        varchar locale
        varchar generation_status
        varchar generation_phase
        integer source_content_version
        integer content_version
        varchar title
        varchar slug
        text article_markdown
        varchar meta_title
        varchar meta_description
        jsonb primary_keywords
        jsonb faqs
        jsonb sources
        varchar openai_response_id
        varchar generation_model
        text error_message
        timestamptz generation_started_at
        timestamptz published_at
        timestamptz created_at
        timestamptz updated_at
        timestamptz deleted_at
    }
```

### 5.1 `what_is_article` changes

Add only the version field required to establish a stable translation boundary:

| Column | Type | Rule |
| --- | --- | --- |
| `content_version` | integer not null default 1 | Increment only when published Korean content materially changes |

Existing Korean content fields and slugs remain in this table. They are not copied into a new Korean translation row.

### 5.2 `what_is_article_translation`

| Column | Type | Rule |
| --- | --- | --- |
| `id` | bigint PK | Internal identifier |
| `article_id` | bigint not null FK | Parent Korean article |
| `source_translation_id` | bigint nullable FK | NULL for English; published English translation ID for other locales |
| `locale` | varchar(10) not null | One of the ten configured translation locales |
| `generation_status` | varchar(20) not null | `PENDING`, `GENERATING`, `IDLE`, or `FAILED` |
| `generation_phase` | varchar(20) not null | Request creation or response polling phase |
| `source_content_version` | integer not null | Korean version for English; English version for all other locales |
| `content_version` | integer not null default 0 | Incremented after every successful localized publication |
| `title` | varchar(200) | Published localized title |
| `slug` | varchar(240) | Published localized slug |
| `article_markdown` | text | Published localized body |
| `meta_title` | varchar(200) | Localized SEO title |
| `meta_description` | varchar(320) | Localized SEO description |
| `primary_keywords` | jsonb not null | Localized keyword array |
| `faqs` | jsonb not null | Localized FAQ and citation data |
| `sources` | jsonb not null | Preserved verified source catalog |
| `openai_response_id` | varchar(100) | Background Responses API ID |
| `generation_model` | varchar(80) | Actual model used |
| `error_message` | text | Sanitized internal worker diagnostic; never exposed by the administrator API or UI |
| `generation_started_at` | timestamptz | Attempt identity and timeout boundary |
| `published_at` | timestamptz nullable | NULL until the first successful publication |
| timestamps | timestamptz | Creation, update, and soft-delete timestamps |

Required constraints and indexes:

```text
UNIQUE (article_id, locale) WHERE deleted_at IS NULL
UNIQUE (locale, slug) WHERE deleted_at IS NULL AND published_at IS NOT NULL
INDEX  (locale, published_at DESC) WHERE deleted_at IS NULL AND published_at IS NOT NULL
INDEX  (generation_status, generation_started_at) WHERE deleted_at IS NULL
CHECK  locale IN ('en','de','ja','fr','es','nl','pt-br','it','pl','zh-tw')
CHECK  locale = 'en'      -> source_translation_id IS NULL
CHECK  locale <> 'en'     -> source_translation_id IS NOT NULL
CHECK  published_at IS NULL OR all required public content columns are non-null
```

The service must additionally verify that a non-English `source_translation_id` belongs to the same `article_id` and has locale `en`. This cross-row rule belongs in application validation because a simple CHECK constraint cannot safely express it.

### 5.3 Why publication and generation are separate

`published_at` determines whether a localized page is public. `generation_status` describes only the current translation attempt. This allows a previously published page to remain public while a replacement translation is generating or after a regeneration failure.

## 6. Backend Plan

### 6.1 Domain model

Add the following under `domain/whatis`:

- `WhatIsArticleTranslation` entity;
- `WhatIsTranslationLocale` enum or validated value type;
- `WhatIsTranslationStatus` enum;
- translation repository;
- translation orchestration service;
- translation Responses API client;
- translation worker;
- minimal translation storage-contract parser.

Do not add a provider abstraction, Redis queue, event bus, webhook, or distributed lock for the initial implementation. Reuse the existing scheduled polling architecture and row-lock/state checks.

### 6.2 Triggering the English stage

After a Korean article is first published, the publication transaction records the new `content_version`. Translation work is scheduled after that transaction commits. The OpenAI network request must not execute inside the publication transaction.

The English translation row records:

```text
locale = en
source_translation_id = NULL
source_content_version = Korean article.content_version
generation_status = PENDING
```

### 6.3 Triggering the downstream stage

After English publication commits successfully, create or mark pending the nine downstream rows. Each row records:

```text
source_translation_id = published English translation.id
source_content_version = published English translation.content_version
generation_status = PENDING
```

The worker may process these nine rows in parallel with a configured, bounded concurrency limit. It must not create a downstream request until the English pivot is public and its version matches the scheduled source version.

### 6.4 Structured translation request

The translation request receives only trusted server-produced fields:

- target locale and locale-specific writing rules;
- source title, body, metadata, keywords, FAQs, and source catalog;
- immutable article ID and source content version;
- slug rules from the locale registry.

The strict schema should return:

```text
title
slug
metaTitle
metaDescription
primaryKeywords[]
articleMarkdown
faqs[] { question, answer, citationIds[] }
```

English receives the Korean published record. Every other locale receives the English published translation. The downstream request must not include the Korean body as an alternate input because that would make the translation source ambiguous.

### 6.5 Minimal publication contract

Before publication, check only what is required to parse and safely persist the result:

- configured locale and correct source locale;
- source version still current;
- locale and slug uniqueness;
- NFC-normalized Unicode slug;
- no slash, query, fragment, control character, leading/trailing hyphen, or repeated hyphen;
- required structured JSON fields are present;
- citation IDs resolve only to the inherited verified source catalog;

Do not compare translation content against the source's code blocks, headings, FAQ count, citation count, length, or script. After the contract check, replace all localized public fields and increment `content_version` in one transaction. Recheck attempt identity, source version, and response ID while holding the row lock.

### 6.6 Public API

Keep the Korean API contract unchanged:

| Method | Path | Result |
| --- | --- | --- |
| `GET` | `/api/what-is/articles` | Published Korean summaries |
| `GET` | `/api/what-is/articles/{slug}` | Published Korean article |

Add explicit locale routes rather than overloading the Korean slug endpoint:

| Method | Path | Result |
| --- | --- | --- |
| `GET` | `/api/what-is/locales/{locale}/articles` | Published localized summaries |
| `GET` | `/api/what-is/locales/{locale}/articles/{slug}` | Published localized article |

The public detail response must include an `alternates` array generated from the database:

```text
locale
languageTag
slug
updatedAt
```

It includes Korean plus only currently published translations. The frontend must not guess translated slugs from titles or from another locale's slug.

### 6.7 Administrator boundary

Do not add translation status, translation controls, retry actions, or translation errors to the administrator UI. Do not add administrator translation endpoints. The regular Korean publish action starts the pipeline automatically, and translation processing remains a backend concern.

## 7. Frontend Plan

### 7.1 Route resolution

The current Korean detail route already occupies `/what-is/[slug]`. Next.js cannot add a separate `/what-is/[language]` dynamic route at the same level. Consolidate the route as:

```text
app/(web)/(what-is)/what-is/page.tsx
app/(web)/(what-is)/what-is/[segment]/page.tsx
app/(web)/(what-is)/what-is/[segment]/[slug]/page.tsx
```

Resolution rules:

- no segment: Korean index;
- one reserved language segment: localized index;
- one non-language segment: Korean detail;
- reserved language plus slug: localized detail;
- unsupported language-like segment plus slug: 404;
- any missing or unpublished localized record: 404.

Rename the dynamic parameter from `[slug]` to `[segment]` and extract Korean detail rendering into a shared server component so route classification does not duplicate the article UI.

### 7.2 Server data access

Extend `lib/what-is/articles.ts` with locale-aware functions while retaining the current Korean functions:

```text
getWhatIsArticleSummaries()
getWhatIsArticle(slug)
getLocalizedWhatIsArticleSummaries(locale)
getLocalizedWhatIsArticle(locale, slug)
```

All initial public content remains fetched in async Server Components. Do not move initial article loading into `useEffect`.

### 7.3 Localized UI

Add server-only dictionaries for fixed interface copy:

- hero title and description;
- recent articles and related articles headings;
- article CTA labels;
- breadcrumb labels;
- FAQ headings;
- publication and update date labels;
- language selector labels;
- empty and error states;
- accessible names.

Article content comes from the database; only fixed What Is interface text belongs in dictionaries. Every locale root reuses the existing Korean page's `SiteHeader`, image hero, article-card grid, FAQ accordion, and `SiteFooter` components and class names. Only What Is copy and destination URLs vary by locale; do not introduce a separate localized shell or simplified layout. The shared site-wide header and footer retain the site's existing global navigation, while What Is hero, list, article, breadcrumb, and FAQ copy is localized.

The existing `(web)` root currently emits `<html lang="ko">`. The implementation must make the rendered document language correct for localized What Is requests, using a server-derived locale rather than a client-side post-hydration change. If changing the root document language would impose an unacceptable cache boundary on every web route, the localized What Is shell must at minimum wrap all of its content in the correct `lang` attribute while a route-scoped server solution is implemented. No client-only `document.documentElement.lang` mutation is accepted as the final state.

### 7.4 Language selector

The Korean and localized index pages link to every published locale index. An article detail page links only to exact published variants returned by `alternates`.

- Selecting a language on an article opens the same article in that language.
- An unavailable translation is shown as unavailable or omitted; it must not silently redirect to an index or unrelated article.
- Do not automatically redirect based on `Accept-Language`, IP address, cookie, or browser locale.
- Language links must be crawlable `<a>`/Next `Link` elements rendered in server HTML.

### 7.5 Localized slugs

Keep established IT proper nouns in their normal form and localize the search-intent portion. Examples:

```text
/what-is/en/how-to-clear-github-actions-cache
/what-is/de/github-actions-cache-loeschen
/what-is/ja/github-actions-キャッシュ削除
/what-is/fr/supprimer-cache-github-actions
/what-is/es/borrar-cache-github-actions
/what-is/nl/github-actions-cache-verwijderen
/what-is/pt-br/limpar-cache-github-actions
/what-is/it/cancellare-cache-github-actions
/what-is/pl/usuwanie-cache-github-actions
/what-is/zh-tw/github-actions-清除快取
```

Use `encodeURIComponent` once when constructing internal links, canonical URLs, and sitemap URLs. Decode and validate once at the API boundary. Do not store percent-encoded slugs in the database.

## 8. SEO Plan

### 8.1 Canonical

Every page has one absolute self-referencing canonical:

```text
/what-is/{koreanSlug}                    -> itself
/what-is/en/{englishSlug}                -> itself
/what-is/de/{germanSlug}                 -> itself
```

Localized pages must not canonicalize to Korean or English. Query variants canonicalize to the same locale URL without the query string.

### 8.2 `hreflang`

Use Next.js metadata `alternates.languages` as the single implementation source for HTML `hreflang` links. Do not duplicate the same alternate mapping in HTTP headers and sitemap XML.

Each published variant emits an identical reciprocal set containing:

- `ko` for the Korean URL;
- every published localized variant;
- `x-default` pointing to the Korean URL.

The index cluster connects `/what-is` with each published localized index. The article cluster is based on `article_id`, never on matching slugs or titles.

### 8.3 Metadata

Generate locale-specific values for:

- `<title>` using `<localized page title> - 쉬었음.com`;
- meta description;
- self-canonical;
- `alternates.languages`;
- Open Graph title, description, URL, and locale;
- Twitter title and description;
- Article published and modified times.

### 8.4 Structured data

Localized detail pages emit:

- `Article` with localized `headline`, `description`, URL, and `inLanguage`;
- `BreadcrumbList` with localized visible labels and localized URLs;
- `FAQPage` only when the same localized FAQs are visible on the page.

The structured data must use the page's self-canonical URL. It must not claim a translation is published before the public API exposes it.

### 8.5 Internal linking and indexability

- Every localized article is linked from its localized index.
- Related articles are selected only from the same locale.
- Language variants link to one another through both visible language controls and metadata.
- An index with no published articles is not exposed in navigation or a sitemap.
- Draft and generation URLs return 404 rather than a thin placeholder page.
- `robots.txt` continues to point to the root sitemap index.

## 9. Sitemap Plan

Create exactly one canonical URL sitemap per language:

```text
/sitemaps/sitemap-what-is-ko.xml
/sitemaps/sitemap-what-is-en.xml
/sitemaps/sitemap-what-is-de.xml
/sitemaps/sitemap-what-is-ja.xml
/sitemaps/sitemap-what-is-fr.xml
/sitemaps/sitemap-what-is-es.xml
/sitemaps/sitemap-what-is-nl.xml
/sitemaps/sitemap-what-is-pt-br.xml
/sitemaps/sitemap-what-is-it.xml
/sitemaps/sitemap-what-is-pl.xml
/sitemaps/sitemap-what-is-zh-tw.xml
```

The root `/sitemap.xml` remains the sitemap index and lists all eleven What Is sitemap URLs along with the other feature sitemaps.

Rules for every locale sitemap:

- include the locale index only when that locale is public and has at least one published article;
- include only public canonical article URLs for that locale;
- use `updated_at` only when the public content materially changed;
- output absolute URLs;
- percent-encode non-ASCII slug characters in XML locations;
- never include admin, draft, failed, generating, deleted, redirect-source, or query URLs;
- do not add `hreflang` XML extensions because HTML metadata is the canonical alternate implementation.

`sitemap-what-is.xml` is replaced by `sitemap-what-is-ko.xml` in the root index. During deployment, remove any old Search Console submission for `sitemap-what-is.xml` after Google has successfully fetched the new Korean sitemap. A short permanent redirect from the old sitemap URL to the Korean sitemap may be kept only for migration safety; it is not listed in the root index and is not a second managed sitemap.

## 10. Migration Plan

### Phase 1: Database and read contract

1. Add a new Flyway migration; never edit an applied What Is migration.
2. Add `what_is_article.content_version`.
3. Create `what_is_article_translation`, constraints, and indexes.
4. Add entity, repository, locale registry, and public DTOs.
5. Add locale-aware public endpoints and security allowlisting.

Completion gate: existing Korean tests and URLs are unchanged, and empty translation tables do not alter Korean output.

### Phase 2: English pipeline

1. Implement Korean-publication-to-English scheduling.
2. Add the English structured translation prompt and minimal storage-contract parser.
3. Store response IDs and resume polling after restart.
4. Publish English atomically.
5. Expose English API, index, detail, metadata, and sitemap.
6. Backfill one pending English row for every Korean article that was already published before the multilingual migration.

Completion gate: one real article completes Korean -> English, with correct source version, SSR content, canonical, reciprocal `ko`/`en` hreflang, and sitemap membership.

### Phase 3: Downstream pipeline

1. Trigger the nine locales only from a published English version.
2. Add bounded independent background processing.
3. Add locale-specific dictionaries, slug rules, metadata, and public UI.
4. Add the nine locale sitemaps.

Completion gate: database evidence proves every downstream row references the English translation and English content version, not Korean input.

### Phase 4: Regeneration and redirects

1. Verify Korean updates regenerate English first.
2. Verify downstream regeneration begins only after new English publication.
3. Keep old published translations available during failures.
4. Add a redirect record and 301 handling only if published localized slugs can be edited.

### Phase 5: Deployment and search submission

1. Deploy the backend migration and compatible API first.
2. Verify Korean and localized APIs in production.
3. Deploy the frontend routes and sitemap index.
4. Fetch all locale sitemaps as Googlebot.
5. Submit the root sitemap index in Search Console and monitor each locale sitemap separately.
6. Inspect representative Korean, English, Japanese, `pt-BR`, and `zh-TW` URLs in Search Console.

## 11. Verification Plan

### Backend and database

- Flyway migration succeeds from an empty database and the current schema.
- Existing Korean What Is tests remain green.
- English cannot reference another translation as its source.
- A non-English translation cannot reference Korean or a different article's English row.
- Only one active translation row exists per article and locale.
- Only one active slug exists per locale.
- Downstream work is not queued when English fails.
- Downstream work records the published English version.
- A stale response cannot overwrite a newer source-version result.
- Regeneration failure preserves the previous public translation.
- Public APIs return only rows with a successful first publication.
- Unknown locales and malformed Unicode slugs return 404.

### Frontend and SSR

- `npm run lint` and `npm run build` pass.
- Every supported route renders its main content in server HTML.
- Existing Korean index and all current Korean article URLs remain unchanged.
- `/what-is/en` is classified as an English index, not a Korean article slug.
- Unsupported two-segment localized routes return 404.
- Every localized page has exactly one self-canonical.
- Every article variant has an identical, reciprocal `hreflang` set.
- Unpublished locales do not appear in the language selector or metadata.
- Related article links remain within the current locale.
- Japanese and Traditional Chinese links are encoded once and resolve successfully.
- The rendered document or complete localized shell has the correct language attribute before hydration.
- Visible content, metadata, JSON-LD, and API data agree.

### Sitemaps

- `/sitemap.xml` lists all eleven `sitemap-what-is-{language}.xml` files.
- Each sitemap returns valid UTF-8 XML and HTTP 200.
- The Korean sitemap contains `/what-is` and only Korean article URLs.
- Each localized sitemap contains its locale index and only that locale's published articles.
- No URL appears in the wrong locale sitemap.
- Every sitemap URL returns 200, is self-canonical, and is indexable.
- Deleted, failed, pending, and generating translations are absent.
- `lastmod` changes only after a material public content update.

### End-to-end pipeline

For one controlled article, record evidence for:

```text
Korean article ID and content version
-> English translation ID, source version, publication time, and URL
-> each downstream translation ID, English source ID/version, publication time, and URL
-> canonical/hreflang cluster
-> locale sitemap entries
```

The implementation is not complete based only on build success or translation rows. It requires API, SSR HTML, metadata, sitemap, and database evidence for the same article.

## 12. Rollout and Traffic Measurement

Deploy the English pivot and nine-locale fan-out together after the end-to-end checks above pass. Only successfully completed structured translation results become public.

Monitor by locale sitemap and URL prefix:

- discovered, crawled, and indexed URL counts;
- Google-selected canonical versus declared canonical;
- `hreflang` and redirect errors;
- impressions, clicks, CTR, and average position;
- query language and country distribution;
- organic landing sessions and engaged sessions;
- translation failures and time from Korean publication to localized publication.

Search Console sitemap submission is a discovery signal, not proof of indexing. A locale should be expanded based on valid pages and observed search demand, not by publishing thin placeholders to increase URL count.

## 13. Explicit Non-Goals

- Translating the rest of the product outside What Is
- Domain- or IP-based country targeting
- Automatic language redirects
- Cookie-dependent localized article content
- Direct Korean-to-non-English downstream translation
- Runtime machine translation in the browser
- Publishing incomplete locale index pages
- Redis, a message broker, or a distributed worker system in the initial version
- Maintaining static translation files as a second content source
