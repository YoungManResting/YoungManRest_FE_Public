# Rested Frontend

Next.js(App Router) 기반 프론트엔드입니다.

## 시작하기

개발 서버 실행:

```bash
npm run dev
```

브라우저에서 [http://localhost:3010](http://localhost:3010) 으로 접속합니다.

## 백엔드 연결

개발 서버는 `/api/*` 요청을 기본값 `http://localhost:8080`의 백엔드로 프록시합니다.
다른 백엔드를 사용할 때는 실행 환경에 `BACKEND_ORIGIN`을 설정합니다.

인증은 서버 세션 쿠키를 사용합니다. 상태 변경 요청은 `XSRF-TOKEN` 쿠키 값을
`X-XSRF-TOKEN` 헤더에 자동으로 담아 전송합니다.

## 스크립트

| 명령어 | 설명 |
| --- | --- |
| `npm run dev` | 개발 서버 실행 (포트 3010) |

## 디렉터리 구조

- `app/` — 라우트, 레이아웃, 전역 스타일, 로컬 폰트
- `components/` — 화면별 UI 컴포넌트 (`landing`, `study`, `onboarding`, `layout`, `ui` 등)
- `lib/` — 공통 유틸리티
- `public/` — 정적 파일

