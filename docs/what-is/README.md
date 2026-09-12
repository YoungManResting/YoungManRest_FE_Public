# What Is 자동 발행 설계 및 구현

최종 갱신일: 2026-09-12

관리자가 `/admin/what-is`에 토픽을 등록하고 **진행**을 누르면, 백엔드가 OpenAI Responses API로 웹을 조사해 게시글을 생성하고 검증을 통과한 결과만 DB에 발행합니다. 공개 페이지와 SEO 데이터도 모두 DB를 원본으로 사용합니다.

로컬 검증 기준은 다음과 같습니다.

- 프론트엔드: `http://127.0.0.1:3010`
- 백엔드: `http://127.0.0.1:8080`

## 문서 구성

1. [현재 구조와 확정 범위](./01-current-state-and-scope.md)
2. [백엔드, DB 및 API](./02-backend-db-api.md)
3. [OpenAI 생성 워크플로우](./03-openai-generation.md)
4. [프론트엔드, SEO 및 기존 글 이관](./04-frontend-seo-migration.md)
5. [구현 순서와 검증 기준](./05-implementation-verification.md)
6. [다국어 프론트엔드, 백엔드 및 ERD 작업 계획](./06-multilingual-frontend-backend-erd-plan.md)

## 확정 결정

- 생성 모델은 `gpt-5.6-terra`로 고정합니다.
- 조사와 집필을 분리한 두 번의 `POST /v1/responses`를 사용합니다. 조사 단계만 `web_search`를 필수로 사용하고, 집필 단계는 서버가 발급한 출처 ID와 strict JSON Schema만 사용합니다.
- DB의 `what_is_article` 한 테이블을 토픽, 생성 상태, 발행 결과의 단일 원본으로 사용합니다.
- 초기 구현은 Spring 스케줄러의 polling만 사용합니다.
- OpenAI 호출은 Spring `RestClient`로 직접 구현하며 별도 SDK를 추가하지 않습니다.
- 게시글을 프론트엔드 런타임 파일로 생성하지 않습니다.
- 검색이 실제로 수행되지 않았거나 품질 검증에 실패한 결과는 발행하지 않습니다.
- 기존 오픈소스/GitHub 게시글 URL은 그대로 유지합니다.
- 토픽과 제목은 분리합니다. 입력은 조사 범위로 사용하고 검색 의도에 맞는 직관적인 질문형 제목을 생성합니다.

## 로컬 구현 확인

2026-09-11 Chrome의 로그인된 관리자 화면에서 AI 역량검사 토픽 등록 → 진행/재시도 → 완료 → 공개 게시글 열기까지 확인했습니다.

- 발행 글: [AI 역량검사에서는 무엇을 평가하고, 어떻게 준비해야 하나요?](http://127.0.0.1:3010/what-is/AI-역량검사에서는-무엇을-평가하고-어떻게-준비해야-하나요)
- 모델: Terra, 완료된 웹 검색 2회, DB `PUBLISHED`
- 본문 13,741자(참고 자료·Markdown 포함), FAQ 5개, 저장 출처 URL 11개
- SEO metadata, Article/BreadcrumbList/FAQPage, FAQ 일치 및 사이트맵 포함 확인
- 백엔드 관련 테스트 21개(Flyway 포함), 프론트 lint/build 통과
- 기존 글 15,368자 원문과 DB 본문 일치, 기존 URL 유지

두 초기 시도에서 확인한 H1 표시 문자와 인용 URL 목록 처리 오류는 수정했습니다. 프로덕션 배포나 검색엔진 색인은 수행하지 않았습니다.

## 의도적으로 제외한 확장

- 메시지 큐, 이벤트 버스, Redis 작업 큐
- OpenAI 웹훅
- WebSocket 또는 SSE 진행률
- 모델 fallback
- 예약 발행, 검수 승인 화면, 버전 관리
- 이미지 생성
- 공급자 추상화 인터페이스

위 기능은 현재 한 명의 관리자가 토픽 단위로 생성하는 요구를 해결하는 데 필요하지 않습니다. 운영에서 실제 처리량이나 장애 지표가 필요성을 입증할 때 별도 변경으로 검토합니다.
