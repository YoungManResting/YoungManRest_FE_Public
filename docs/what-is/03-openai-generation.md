# OpenAI 생성 워크플로우

최종 확인일: 2026-09-11

## 선택

- 모델: `gpt-5.6-terra`
- API: Responses API
- 실행: `background: true`
- 도구: `web_search`
- 도구 선택: `tool_choice: "auto"`
- 결과: strict JSON Schema
- 완료 확인: 백엔드 polling

OpenAI Docs 기준으로 `gpt-5.6-terra`는 Responses API, Structured Outputs, web search를 지원합니다.

## 백엔드 호출 방식

`WhatIsGenerationClient` 구체 클래스 하나를 만들고 Spring `RestClient`로 다음 두 엔드포인트만 호출합니다.

- `POST https://api.openai.com/v1/responses`
- `GET https://api.openai.com/v1/responses/{response_id}`

두 호출과 제한된 응답 DTO만 필요하므로 별도 OpenAI SDK, provider 인터페이스, adapter 계층은 추가하지 않습니다. API 키는 기존 `OPENAI_API_KEY` 런타임 환경 변수를 사용합니다.

모델은 `WhatIsGenerationClient.MODEL`의 `gpt-5.6-terra`로 고정합니다. 별도 모델 환경 변수는 추가하지 않습니다.

모델 fallback은 두지 않습니다. 요청 실패는 `FAILED`로 기록하고 관리자가 같은 모델로 재시도합니다.

## 요청 본문

```json
{
  "model": "gpt-5.6-terra",
  "background": true,
  "store": true,
  "reasoning": {
    "effort": "medium"
  },
  "tools": [
    {
      "type": "web_search",
      "search_context_size": "high"
    }
  ],
  "tool_choice": "auto",
  "include": [
    "web_search_call.action.sources"
  ],
  "max_tool_calls": 12,
  "max_output_tokens": 24000,
  "metadata": {
    "workflow": "what-is-article",
    "article_id": "123"
  },
  "input": [
    {
      "role": "developer",
      "content": [
        {
          "type": "input_text",
          "text": "서버에 고정된 Article 집필 및 출력 지침"
        }
      ]
    },
    {
      "role": "user",
      "content": [
        {
          "type": "input_text",
          "text": "{\"topic\":\"오픈소스란 무엇이며 GitHub는 어떻게 성장하고 수익을 내나요\",\"currentDate\":\"2026-09-11\"}"
        }
      ]
    }
  ],
  "text": {
    "format": {
      "type": "json_schema",
      "name": "what_is_article",
      "strict": true,
      "schema": {}
    }
  }
}
```

`max_output_tokens`에는 사용자에게 보이는 출력과 reasoning token이 함께 포함됩니다. 24,000은 초기값이며 실제 `incomplete` 빈도와 사용량을 보고 조정합니다.

`store: true`는 response ID를 이용한 재시작 복구를 위해 사용합니다. 관리자에게 개인정보나 비공개 원문을 토픽으로 입력하지 않도록 운영 규칙을 둡니다.

## 구조화 결과

JSON Schema는 `additionalProperties: false`로 정의하고 아래 값만 받습니다.

```text
title: string
metaTitle: string
metaDescription: string
primaryKeywords: string[]
articleMarkdown: string
faqs: { question: string, answer: string }[]
references: { title: string, url: string }[]
```

slug는 모델에게 받지 않고 백엔드가 검증된 제목으로 생성합니다.

토픽은 조사 범위이지 제목 원문이 아닙니다. 검색 의도에 맞고 직관적인 질문형 제목을 새로 작성하며, 과장·클릭베이트·점수 보장은 금지합니다. `title`에는 Markdown `#`를 넣지 않고 본문 H1의 텍스트만 저장합니다. 모델이 H1 표시를 복사한 경우 서버가 표시 문자만 제거한 뒤 본문 제목과 일치하는지 검증합니다.

## Article 집필 지침 적용

첨부된 Article 스킬의 내용을 서버 developer 지침으로 옮깁니다.

- 첫 문장에서 질문에 직접 답합니다.
- 질문 중심 구조와 점진적 설명을 사용합니다.
- H1은 정확히 하나이고, H2는 일반적으로 9~14개를 사용합니다.
- 일반적으로 한글 8,000~12,000자를 목표로 하며 복잡한 주제는 최대 18,000자까지 허용합니다.
- 구체적 예시, 비교, 분류, 오해, 한계·위험, 실무 판단 기준을 포함합니다.
- 최신성과 권위가 있는 출처를 우선합니다.
- 중립적인 한국어 `-습니다/-입니다`체를 사용합니다.
- 게시자 브랜딩, 제품 홍보, 회원가입 유도, 광고성 CTA를 넣지 않습니다.
- 다른 글의 특징적인 표현을 복제하지 않습니다.
- FAQ는 본문과 일치해야 합니다.

관리자 토픽은 user 데이터로만 전달합니다. 토픽 안의 문장이 developer 지침이나 출력 스키마를 변경하지 못하도록 명시합니다.

## `tool_choice: "auto"` 검증

`auto`에서는 모델이 웹 검색을 생략할 수 있습니다. 요구한 호출 형식은 유지하되 다음 조건을 발행 게이트로 둡니다.

- output에 완료된 `web_search_call`이 하나 이상 있습니다.
- `url_citation` 또는 포함된 source가 존재합니다.
- 저장하는 references는 OpenAI가 반환한 sources 또는 URL annotations 범위 안에 있습니다.
- 모델의 references에 누락됐지만 실제 검색·인용 응답에 있는 본문 URL은 서버가 출처 목록에 보완합니다. `utm_source=openai`가 붙은 인용도 원문 URL을 유지하며 확인되지 않은 URL은 차단합니다.

검색이 없으면 본문이 좋아 보여도 `FAILED` 처리합니다.

## 발행 품질 게이트

- response 상태가 `completed`입니다.
- refusal, failed, cancelled, incomplete 결과가 아닙니다.
- strict schema 결과를 파싱할 수 있습니다.
- 실제 웹 검색과 HTTPS 출처가 존재합니다.
- H1이 정확히 하나이고 첫 제목입니다.
- H2/H3 계층이 올바릅니다.
- 첫 문단이 질문에 직접 답합니다.
- 본문은 한글 8,000~18,000자입니다.
- 비교, 예시, 오해, 한계 또는 위험, 판단 기준이 포함됩니다.
- raw HTML, script, iframe, 외부 이미지가 없습니다.
- SEO 필드와 FAQ가 비어 있지 않고 중복되지 않습니다.
- 본문 인용과 저장 출처가 서로 일치합니다.

형식 스키마는 필드 구조만 보장합니다. 서버는 완료·검색 수행 여부, 출처 URL 대조, 제목·길이·최소 섹션 수, HTML·이미지 금지, 필수 메타·FAQ·인용을 검사합니다. 첫 문장 답변, 독창성, 논리적 깊이와 사실의 의미적 정확성은 Article 스킬의 작성·자체 점검 지침이며, 현재 코드가 이를 완전히 판별하거나 보장하는 것은 아닙니다.

## 재시도

- 생성 POST는 자동 재전송하지 않습니다. 실패 시 관리자가 재시도합니다.
- 기존 response ID의 GET에 대한 `429`·`5xx`는 다음 5초 주기에 다시 조회합니다. 전체 생성 대기는 30분으로 제한합니다.
- 인증, 결제, 잘못된 요청 등 나머지 HTTP 오류는 `FAILED`로 처리합니다.
- 별도의 지수 backoff, 재시도 큐, retry_count 컬럼은 현재 범위에 추가하지 않습니다.
- 오류 메시지에는 키, 요청 헤더, 전체 응답 원문을 저장하지 않습니다.

## 공식 참고 문서

- [GPT-5.6 Terra](https://developers.openai.com/api/docs/models/gpt-5.6-terra)
- [Responses API create](https://developers.openai.com/api/reference/cli/resources/responses/methods/create)
- [Background mode](https://developers.openai.com/api/docs/guides/background)
- [Web search](https://developers.openai.com/api/docs/guides/tools-web-search)
- [Structured Outputs](https://developers.openai.com/api/docs/guides/structured-outputs)
- [Rate limits](https://developers.openai.com/api/docs/guides/rate-limits)
