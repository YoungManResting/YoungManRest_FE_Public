# OpenAI 생성 워크플로우

최종 확인일: 2026-09-11

## 현재 구조

- 모델: `gpt-5.6-terra`
- API: Responses API, `background: true`, `store: true`
- 조사: `web_search`, `tool_choice: "required"`, 최대 8회
- 집필: 조사 응답에서 추출한 짧은 조사 요약과 서버 발급 출처 카탈로그만 전달
- 결과: strict JSON Schema
- 완료 확인: 백엔드 polling

조사와 집필을 분리해 모델이 임의 URL을 본문에 만들지 못하게 합니다. 별도 OpenAI SDK나 provider 추상화 없이 `WhatIsGenerationClient`가 `POST /v1/responses`와 `GET /v1/responses/{response_id}`만 호출합니다.

## 조사 단계

서버는 관리자 토픽과 현재 날짜를 user 데이터로 전달합니다. developer 지침은 권위 있는 1차 출처를 우선하여 웹을 검색하고, 5,000자 이내의 사실·주의점·비교 조사 메모만 만들도록 제한합니다.

요청은 `reasoning.effort: "low"`, `search_context_size: "high"`, `max_tool_calls: 8`, `max_output_tokens: 4000`을 사용합니다. 장문 집필은 `medium`을 유지하지만 사실 수집과 요약만 하는 조사 단계는 `low`로 줄입니다. 완료된 `web_search_call.action.sources`가 없으면 발행을 중단합니다.

서버는 검색 결과의 HTTPS URL에 출처 ID `S1`, `S2` 등을 부여합니다. `utm_*` 추적 파라미터를 제거한 URL을 기준으로 중복 출처를 합치며, 동일 URL에 도메인명보다 구체적인 제목이 있으면 그 제목을 사용합니다.

## 집필 단계

집필 요청은 웹 검색 도구 이력과 조사 대화 전체를 이어받지 않습니다. 완료된 조사 응답에서 본문 요약만 추출해 다음 동적 데이터로 전달합니다.

```json
{
  "keyword": "Redis를 언제 도입해야 하나요",
  "research_brief": "Redis 도입 판단에 필요한 핵심 조사 결과...",
  "source_catalog": [
    {
      "id": "S1",
      "title": "Redis 데이터 제거 정책",
      "url": "https://redis.io/docs/latest/operate/rc/databases/configuration/data-eviction-policies/"
    }
  ]
}
```

고정 developer 지침은 백엔드 `src/main/resources/what-is/SKILL.md` 한 파일에서 관리합니다. 범용 작성 절차와 예시를 반복하지 않고 실제 발행 품질과 제약만 둡니다.

- 자연스러운 한국어 질문 제목과 8,000~18,000자 본문
- 첫 문단의 직접 답변, 질문형 구조, 예시·비교·한계·판단 기준
- 중립성, 독창성, 비홍보성
- 본문 인용은 서버 전용 `{{cite:S1}}` 형식만 허용
- raw URL, Markdown 링크, 각주, HTML, 이미지, 수동 목차와 참고 자료 섹션 금지
- FAQ 답변은 평문으로 생성하고 출처는 `citationIds`에만 기록
- 렌더링 수식은 `$...$`와 독립된 `$$...$$`만 사용하고, 복사용 LaTeX는 코드로 표시
- Markdown 표 안의 절댓값은 `|x|` 대신 `\\lvert x \\rvert` 사용

서버 검증기는 카탈로그에 존재하는 인용 ID만 설명형 Markdown 링크로 변환합니다. 모델이 만든 URL은 저장할 수 없습니다.

## 구조화 결과

JSON Schema는 `strict: true`, `additionalProperties: false`이며 다음 필드만 받습니다.

```text
title: string
metaTitle: string
metaDescription: string
primaryKeywords: string[]
articleMarkdown: string
faqs: { question: string, answer: string, citationIds: string[] }[]
```

slug, 최종 출처 목록과 링크는 모델 출력이 아니라 서버가 생성합니다. 스키마 구조를 developer 프롬프트에 다시 나열하지 않아 입력 토큰과 지시 충돌을 줄입니다.

## 발행 검증

- 두 응답 모두 `completed`
- 실제 웹 검색과 하나 이상의 HTTPS 출처 존재
- H1 하나, H2 최소 5개, 본문 8,000~18,000자
- HTML, 이미지, raw URL, Markdown 링크 없음
- 모든 본문·FAQ 인용 ID가 조사 카탈로그에 존재
- 제목, SEO 필드, 키워드와 FAQ가 유효

검증을 통과한 뒤에만 서버가 인용 토큰을 링크로 변환하고 글·FAQ·출처를 한 트랜잭션에서 발행합니다.

프론트는 레거시 수식 구분자를 정규식으로 보정하지 않습니다. 저장된 Markdown을 `remark-gfm`과 `remark-math`로 파싱하고 `rehype-katex`로 렌더링합니다. 따라서 코드 영역은 수식 변환 대상이 아니며, 생성 단계가 위의 표준 수식 계약을 지켜야 합니다.

## 토큰과 캐시

고정 지침을 입력 앞에, 토픽·조사 요약·출처 카탈로그를 뒤에 둡니다. 조사·집필 요청에는 각각 고정된 `prompt_cache_key`를 사용합니다. 긴 범용 가이드, 웹 검색 도구 이력 재전송, 출력 스키마의 자연어 중복과 집필 단계의 중복 날짜 입력을 제거했습니다.

`max_output_tokens`는 상한이며 실제 사용량이 아닙니다. 집필은 장문 본문과 reasoning을 포함하므로 24,000 상한을 유지하고, 조사 출력만 4,000으로 줄였습니다.

## 재시도

- 생성 POST는 별도 중복 요청을 만들지 않습니다.
- 기존 response ID의 GET에서 발생한 `429`·`5xx`는 다음 polling 주기에 다시 조회합니다.
- 전체 생성은 30분 후 실패 처리합니다.
- 오류에는 API 키, 요청 헤더와 전체 응답을 저장하지 않습니다.

## 공식 참고 문서

- [Responses API](https://developers.openai.com/api/reference/cli/resources/responses/methods/create)
- [Structured Outputs](https://developers.openai.com/api/docs/guides/structured-outputs)
- [Web search](https://developers.openai.com/api/docs/guides/tools-web-search)
- [Model guidance](https://developers.openai.com/api/docs/guides/latest-model)
