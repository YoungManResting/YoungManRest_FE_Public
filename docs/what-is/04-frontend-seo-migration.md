# 프론트엔드, SEO 및 기존 글 이관

## 관리자 화면

1. `/admin/what-is`에서 관리자 목록 API를 호출해 DB 토픽을 표시합니다.
2. 토픽 등록은 기존 `/api` same-origin 프록시와 CSRF 규칙을 사용합니다.
3. **진행** 클릭은 생성 API를 한 번 호출합니다.
4. `GENERATING` 행의 버튼을 비활성화합니다.
5. 생성 중인 행이 있을 때만 관리자 목록을 polling합니다.
6. `FAILED`에는 정리된 오류와 **재시도** 버튼을 표시합니다.
7. `PUBLISHED`에는 `/what-is/{slug}` 링크를 표시합니다.
8. 새로고침 후에도 목록과 상태를 DB에서 복구합니다.

별도의 실시간 진행률, WebSocket, SSE는 구현하지 않습니다. OpenAI가 제공하는 상태는 세밀한 퍼센트 진행률이 아니므로 `생성 중` 표시만 제공합니다.

## 공개 목록과 상세

- `lib/what-is/articles.ts`의 파일 읽기를 백엔드 공개 API 조회로 교체합니다.
- 기존 `WhatIsArticle` Markdown 렌더러와 목차 UI를 재사용합니다.
- 목록과 상세는 `PUBLISHED`만 사용합니다.
- 상세 API가 404를 반환하면 Next.js `notFound()`를 호출합니다.
- 초기 구현에서는 현재 프로젝트의 일반적인 서버 fetch 정책을 따르고 별도 캐시 무효화 체계를 추가하지 않습니다.

## SEO 메타데이터

상세 페이지의 `generateMetadata`가 DB 필드로 다음 값을 생성합니다.

- title: `metaTitle`
- description: `metaDescription`
- keywords: `primaryKeywords`
- canonical: `/what-is/{slug}` 절대 URL
- Open Graph: title, description, URL, article type, published time
- Twitter: title, description, summary card

## 구조화 데이터

본문 화면에 다음 JSON-LD를 추가합니다.

- `Article`: headline, description, datePublished, dateModified, mainEntityOfPage
- `BreadcrumbList`: 홈 → What Is → 게시글
- `FAQPage`: 화면에 실제 보이는 FAQ와 동일한 질문·답변

임의의 기자나 편집자 이름은 만들지 않습니다. 운영 주체가 코드와 정책으로 확정되어 있지 않으면 publisher 확장은 하지 않습니다.

## 사이트맵

`sitemap-what-is.xml`을 정적 `ARTICLE_FILES`가 아닌 공개 게시글 데이터로 생성합니다.

- `PUBLISHED`만 포함합니다.
- URL은 DB slug를 사용합니다.
- `lastModified`는 실제 수정 시각을 사용합니다.

## slug

- 백엔드가 제목에서 한글과 영문을 보존한 slug를 생성합니다.
- 공백과 구분 문자는 `-`로 정규화합니다.
- 충돌할 때만 후발 게시글에 `-{articleId}`를 붙입니다.
- 기존 URL은 변경하지 않습니다.

기존 URL:

```text
/what-is/오픈소스란-무엇이며-GitHub는-어떻게-성장하고-수익을-내나요
```

## 기존 게시글 이관

1. `V55__create_what_is_article.sql`로 테이블과 slug unique 인덱스를 만듭니다.
2. `V56__seed_existing_what_is_article.sql`로 기존 글을 `PUBLISHED` 상태로 넣습니다.
3. 기존 Markdown 본문, 제목, slug, SEO, FAQ, 출처를 이관합니다.
4. 로컬에서 기존 URL의 본문, 목차, 링크, 메타데이터를 확인합니다.
5. 동등성 확인 후 정적 Markdown, `ARTICLE_FILES`, 파일 로더를 제거합니다.

DB 전환 후 정적 파일 fallback을 남기지 않습니다.
