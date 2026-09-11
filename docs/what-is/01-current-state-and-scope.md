# 현재 구조와 확정 범위

## 목표

다음 흐름을 완성합니다.

```text
토픽 등록 → 진행 클릭 → 웹 조사 및 게시글 생성 → 서버 검증 → DB 발행
        → /what-is/{slug} 공개 → SEO·FAQ·사이트맵 반영
```

## 현재 프론트엔드

- 관리자 진입점은 `app/(web)/(admin)/admin/what-is/page.tsx`입니다.
- 토픽 UI는 `components/admin/what-is-topic-composer.tsx`에 있습니다.
- 토픽 목록은 서버에서 DB API로 최초 조회하며, 등록·진행·재시도도 API와 연결되어 있습니다.
- 생성 중일 때만 5초 간격으로 상태를 확인하고, 새로고침해도 DB 상태를 복구합니다.
- 공개 상세 페이지는 `app/(web)/(what-is)/what-is/[slug]/page.tsx`입니다.
- `lib/what-is/articles.ts`가 공개 DB API를 조회합니다. 한글 slug는 디코딩 후 한 번만 인코딩해 전달합니다.
- 기존 정적 본문은 V56으로 DB에 이관했고, 내용 동일성 확인 후 중복 파일을 제거했습니다.
- `components/what-is/what-is-article.tsx`와 기존 H2/H3 목차 UI를 재사용합니다.
- What Is 사이트맵은 발행 완료된 DB 게시글 목록을 사용합니다.

상세 페이지는 DB의 SEO 필드와 FAQ를 SSR 및 metadata, Article/BreadcrumbList/FAQPage JSON-LD에 반영합니다. canonical 호스트는 기존 사이트 공통 `SITE_ORIGIN`을 사용합니다. 로컬에서 확인했다고 프로덕션에 게시된 것은 아닙니다.

## 현재 백엔드

- Java 21, Spring Boot 3.5.x, JPA, PostgreSQL, Flyway를 사용합니다.
- `@EnableAsync`, `@EnableScheduling`이 이미 활성화되어 있습니다.
- `OPENAI_API_KEY` 설정이 존재합니다.
- 기존 Spring AI `ChatClient` 코드는 Chat Completions 중심이므로 이번 Responses API의 background 조회와 웹 검색 output 처리를 그대로 맡기지 않습니다.
- 관리자 권한은 기존 `AdminAccessService.requireAdmin`을 재사용합니다.
- V55가 `what_is_article` 테이블을 생성하고 V56이 기존 글을 이관합니다.
- `domain/whatis`의 controller/service/repository와 Responses API client/worker/validator를 구현했습니다.
- 관리자 ERD는 실제 DB 스키마를 조회하므로 신규 테이블과 사용자 FK가 자동 표시됩니다.

## 포함 범위

- 토픽 등록과 DB 영속화
- 생성 시작과 실패 재시도
- 생성 중 상태 표시
- OpenAI 웹 검색 기반 한국어 게시글 생성
- Article 스킬의 집필 지침 적용
- 서버 품질 검증 후 자동 발행
- SEO 메타, FAQ, 출처 저장
- 공개 목록 및 상세 API
- SSR 상세 페이지, JSON-LD, 사이트맵
- 기존 게시글의 DB 이관과 URL 유지
- 서버 재시작 후 진행 중 응답 복구

## 구조 원칙

1. DB가 유일한 원본입니다.
2. OpenAI 네트워크 호출 중 DB 트랜잭션을 유지하지 않습니다.
3. 응답 ID를 저장하고 완료 여부를 나중에 조회합니다.
4. OpenAI 출력은 신뢰하지 않고 서버에서 검증합니다.
5. 공개 API는 발행 완료 데이터만 반환합니다.
6. 정적 파일과 DB를 동시에 읽는 fallback을 최종 구조에 남기지 않습니다.
