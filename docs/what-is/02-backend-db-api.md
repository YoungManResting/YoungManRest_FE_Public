# 백엔드, DB 및 API

## 단일 테이블

토픽 하나가 게시글 하나로 이어지므로 `topic`, `job`, `article` 테이블을 나누지 않고 `what_is_article` 한 테이블로 구현합니다.

## 상태

| 상태 | 의미 |
| --- | --- |
| `PENDING` | 토픽 등록 후 생성 전 |
| `GENERATING` | OpenAI 요청 생성 또는 완료 대기 중 |
| `PUBLISHED` | 검증을 통과해 공개됨 |
| `FAILED` | API 또는 품질 검증 실패 |

별도 `SUBMITTING` 상태는 두지 않습니다. 진행 요청을 받으면 조건부 업데이트로 `PENDING` 또는 `FAILED`를 `GENERATING`으로 바꾸고, 아직 `openai_response_id`가 없는 오래된 `GENERATING` 행은 실패로 복구합니다.

## 컬럼

| 컬럼 | 형식 | 설명 |
| --- | --- | --- |
| `id` | bigint PK | 내부 식별자 |
| `topic` | varchar(300) not null | 관리자 입력 토픽 |
| `status` | varchar(20) not null | 생성 상태 |
| `title` | varchar(200) | 공개 제목 |
| `slug` | varchar(240) unique | 공개 URL slug |
| `article_markdown` | text | 검증된 본문 |
| `meta_title` | varchar(200) | SEO 제목 |
| `meta_description` | varchar(320) | SEO 설명 |
| `primary_keywords` | jsonb | 핵심 키워드 배열 |
| `faqs` | jsonb | 질문·답변 배열 |
| `sources` | jsonb | 검색 출처 배열 |
| `openai_response_id` | varchar(100) | Responses API 응답 ID |
| `generation_model` | varchar(80) | 실제 사용 모델 |
| `error_message` | text | 관리자용 실패 사유 |
| `created_by_user_id` | bigint FK nullable | 등록 관리자. 기존 파일 이관 글만 NULL |
| `generation_started_at` | timestamptz | 생성 시도 시작 시각, 30분 제한 및 오래된 결과 배제 기준 |
| `published_at` | timestamptz | 발행 시각 |
| `created_at` | timestamptz not null | 생성 시각 |
| `updated_at` | timestamptz not null | 갱신 시각 |
| `deleted_at` | timestamptz | BaseEntity의 삭제 시각 |

`retry_count`는 화면이나 정책에서 사용하지 않으므로 만들지 않습니다. 필요하면 생성 시도 자체를 별도 관측 로그로 확인합니다.

## 관리자 API

| 메서드 | 경로 | 동작 |
| --- | --- | --- |
| `GET` | `/api/admin/what-is/articles` | 토픽과 상태 목록 조회 |
| `POST` | `/api/admin/what-is/articles` | 토픽을 `PENDING`으로 등록 |
| `POST` | `/api/admin/what-is/articles/{id}/generate` | 생성 또는 실패 재시도 시작 |

- 모든 요청은 인증 사용자 ID를 확인하고 `AdminAccessService.requireAdmin`을 호출합니다.
- 생성 시작은 `PENDING`, `FAILED`에서만 허용합니다.
- `GENERATING`, `PUBLISHED`에서 재호출하면 `409 Conflict`를 반환합니다.
- 목록 응답에 상태, 오류, slug를 포함하므로 별도 관리자 단건 조회 API는 만들지 않습니다.

## 공개 API

| 메서드 | 경로 | 동작 |
| --- | --- | --- |
| `GET` | `/api/what-is/articles` | 발행 게시글 목록 |
| `GET` | `/api/what-is/articles/{slug}` | 발행 게시글 상세 |

- `PUBLISHED` 상태만 조회합니다.
- 두 GET 경로를 `SecurityConfig`에 명시적으로 `permitAll` 처리합니다.
- 미발행 또는 존재하지 않는 slug는 `404 Not Found`입니다.

## 트랜잭션 경계

### 생성 시작

1. 짧은 트랜잭션에서 상태를 조건부로 `GENERATING`으로 변경합니다.
2. 5초 간격의 백엔드 worker가 response ID 없는 행을 찾아 트랜잭션 밖에서 OpenAI 요청을 보냅니다.
3. 받은 response ID를 별도 트랜잭션으로 저장합니다.
4. 요청 실패 시 `FAILED`와 정리된 오류를 저장합니다.

### 발행

완료된 OpenAI 결과를 파싱하고 검증한 뒤, 게시글·SEO·FAQ·출처·slug·발행 시각과 `PUBLISHED` 상태를 한 트랜잭션에서 저장합니다.

## polling과 복구

- 기존 Spring 스케줄러가 `GENERATING` 행을 시작 순으로 조회합니다. 초기 운영은 단일 백엔드 인스턴스 기준입니다.
- `GET /v1/responses/{response_id}` 결과가 진행 중이면 다음 주기에 다시 확인합니다.
- 완료면 검증·발행하고, 실패·취소·불완전 결과면 `FAILED` 처리합니다.
- response ID 없이 제한 시간을 넘긴 `GENERATING` 행도 `FAILED`로 복구합니다.
- 행 잠금과 상태 검사로 진행 버튼 연속 클릭을 막고, 결과 저장 시 시작 시각·response ID를 함께 비교해 이전 시도의 결과를 무시합니다. 다중 인스턴스 worker의 분산 실행을 지원하는 구조는 아닙니다.

초기 구조에는 Redis 락, 작업 큐, 웹훅을 추가하지 않습니다.
