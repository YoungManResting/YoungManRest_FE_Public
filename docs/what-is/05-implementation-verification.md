# 구현 순서와 검증 기준

## 2026-09-11 검증 결과

- Chrome 관리자 로그인 세션에서 실제 토픽 등록, 생성 실패 사유, 재시도, 자동 완료 갱신과 공개 링크를 확인했습니다.
- AI 역량검사 글은 DB id 2로 `PUBLISHED`, API와 SSR HTTP 200입니다. 입력 토픽과 공개 제목은 서로 다릅니다.
- `web_search`가 실제 2회 완료된 Terra 응답을 발행했습니다.
- 공개 HTML의 H1 1개, SEO 제목·description·canonical, JSON-LD 3종, DB FAQ 5개와 JSON-LD 일치, 사이트맵 포함을 확인했습니다.
- 관리자 ERD에 `what_is_article`과 `created_by_user_id` FK가 표시됩니다.
- 백엔드 `./gradlew test --tests 'com.rest.server.domain.whatis.*' --tests 'com.rest.server.domain.FlywayMigrationTest'`: 21개 통과.
- 프론트 `npm run lint`, `npm run build`: 통과.
- 기존 8080/9091 서버와 충돌하지 않도록 `./gradlew bootRun --args='--server.port=8081 --management.server.port=0'`으로 별도 기동, 조회 HTTP 200 확인 후 검증 프로세스만 종료했습니다.
- 비로그인 관리자 GET은 401, 없는 공개 slug는 404입니다.
- 기존 본문과 DB 본문의 동일성 확인 후 정적 파일을 제거했습니다. 본문은 V56과 DB에 보존됩니다.
- 단일 백엔드 기준이며, 다중 인스턴스·강제 종료 직전 POST 전송 구간·실제 OpenAI 장애 주입까지 검증한 것은 아닙니다.

아래는 구현 범위별 기준입니다. 의미적 정확성과 독창성은 작성 지침 및 콘텐츠 검토 대상이며, 정규식 검증 통과만으로 보장되지 않습니다.

## 1단계: DB와 조회 API

- V55 테이블 생성
- V56 기존 게시글 이관
- entity, status enum, repository 구현
- 관리자 등록·목록 API 구현
- 공개 목록·상세 API 구현
- 관리자 권한과 공개 GET 보안 설정

완료 조건:

- 토픽 등록 후 새로고침해도 유지됩니다.
- 기존 게시글을 DB API로 조회할 수 있습니다.
- 공개 API에는 `PUBLISHED`만 노출됩니다.

## 2단계: OpenAI 생성

- `WhatIsGenerationClient`의 조사·집필 create와 retrieve 구현
- 고정 developer 지침과 JSON Schema 정의
- 생성 상태 조건부 변경 구현
- 트랜잭션 밖 OpenAI 요청 구현
- response ID 저장과 스케줄 polling 구현
- 품질 게이트, 오류 처리, slug 생성 구현

완료 조건:

- 요청 모델은 항상 `gpt-5.6-terra`입니다.
- 조사 요청에 `web_search`, `tool_choice: "required"`, background가 포함되고 집필 요청에는 strict schema가 포함됩니다.
- 추적 파라미터를 제외한 동일 출처는 하나의 서버 발급 ID로 합쳐집니다.
- 집필 결과는 서버 전용 인용 토큰만 사용하며 raw URL과 Markdown 링크를 포함하지 않습니다.
- 실제 검색이 없는 결과는 발행되지 않습니다.
- 서버 재시작 후 response ID로 조회를 재개합니다.
- 검증된 결과만 원자적으로 `PUBLISHED`가 됩니다.

## 3단계: 관리자 UI

- DB 목록 연결
- 토픽 등록 연결
- 진행과 재시도 연결
- 생성 중 polling
- 완료 링크와 실패 사유 표시

완료 조건:

- 진행 버튼 연속 클릭이 중복 생성을 만들지 않습니다.
- `GENERATING` 동안 버튼이 비활성화됩니다.
- 완료·실패 상태가 자동 갱신됩니다.

## 4단계: 공개 페이지와 SEO

- 공개 목록과 상세를 DB API로 전환
- 기존 Markdown 렌더러 재사용
- 페이지 metadata와 JSON-LD 추가
- FAQ 표시
- DB 기반 사이트맵 전환
- 검증 후 정적 데이터 제거

완료 조건:

- 기존 URL이 유지됩니다.
- 새 게시글이 `/what-is/{slug}`에서 SSR 렌더링됩니다.
- title, description, canonical, Open Graph/Twitter가 DB와 일치합니다.
- 화면 FAQ와 FAQPage JSON-LD가 일치합니다.
- 사이트맵에는 발행 글만 포함됩니다.

## 백엔드 테스트

- 관리자만 토픽을 등록하고 생성할 수 있습니다.
- 공백 토픽과 최대 길이 초과를 거부합니다.
- `PENDING`과 `FAILED`에서만 생성을 시작합니다.
- 중복 생성 요청은 409입니다.
- OpenAI 호출 중 DB 트랜잭션이 유지되지 않습니다.
- create 성공 후 response ID가 저장됩니다.
- completed, failed, cancelled, incomplete 상태를 구분합니다.
- web search 미수행, refusal, 스키마 오류, 품질 오류가 `FAILED`가 됩니다.
- 공개 API는 미발행 데이터를 반환하지 않습니다.
- Flyway 마이그레이션과 `bootRun`을 검증합니다.

## 프론트엔드 및 브라우저 검증

- 변경 파일 lint와 build를 통과합니다.
- `http://127.0.0.1:3010/admin/what-is`에서 등록, 새로고침, 진행, 실패, 재시도를 확인합니다.
- 생성 완료 후 공개 링크를 확인합니다.
- 기존 오픈소스/GitHub URL을 확인합니다.
- HTML head의 SEO 메타와 JSON-LD를 확인합니다.
- What Is 사이트맵을 확인합니다.

## 최종 완료 기준

- 관리자의 한 번의 **진행** 요청으로 생성, 검증, 발행이 이어집니다.
- 게시글, 상태, SEO, FAQ, 출처가 DB에 저장됩니다.
- OpenAI 장애나 서버 재시작이 미완료 게시글의 오발행으로 이어지지 않습니다.
- 검색과 Article 품질 기준을 통과하지 않은 결과는 공개되지 않습니다.
- 정적 파일과 DB의 이중 원본이 남지 않습니다.
- 현재 요구와 관계없는 큐, 웹훅, 실시간 진행률, 모델 fallback이 구현에 포함되지 않습니다.
