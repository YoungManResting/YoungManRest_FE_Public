# Temp Storage 설계 검토 및 확정 기록

## 확정된 제품 결정

| 검토 항목 | 확정 정책 |
| --- | --- |
| 파일 정책 | 보관함당 여러 파일을 허용하고, 모든 파일의 합계를 100 MiB 이하로 제한 |
| 다운로드 | 파일 묶음당 다운로드 세션 최대 2회 |
| 익명 사용 | 허용. rate limit과 세션당 보관함 하나 제한 적용 |
| 다운로드 인프라 | 전용 Download CloudFront + Lambda@Edge + OAC |
| 실시간 상태 | 기존 collaboration WebSocket을 공용화한 `temp-storage` 논리 채널 |
| 장애 처리 | 공유 Valkey 장애 및 상태 유실을 허용. reconciliation·전용 알람은 구현하지 않음 |

## 반영된 설계 변경

### 다중 파일과 용량

기존의 “보관함당 한 파일” 정책은 제거했다. 예약 요청은 파일 배열을 받고, Spring과 S3 POST policy가 파일별 검증 및 보관함 총합 100 MiB 제한을 함께 적용한다. object key는 다음과 같이 파일별 UUID를 사용한다.

```text
temp-storage/{lockerId}/{uploadId}/{fileId}
```

### 다운로드 2회와 Range 재개

다운로드 횟수는 HTTP GET 수가 아니라 다운로드 세션 수다. `/d/{token}`은 단발 token을 consume해 남은 횟수를 원자적으로 차감하고, Edge가 발급한 짧은 `downloadSessionId`/cookie가 같은 세션의 Range 요청과 재개를 허용한다.

따라서 첫 다운로드의 Range GET이 두 번째 다운로드 기회를 소모하지 않는다. 두 번째 세션이 시작되면 목록상 보관함은 비우되, 활성 세션 TTL이 끝난 뒤 이전 UUID object를 삭제한다.

### 익명 점유 및 공격 억제

비로그인 이용은 유지한다. 다만 예약 token 없이 complete/cancel을 허용하지 않고, 같은 익명 세션은 `RESERVED` 또는 `OCCUPIED` 보관함 하나만 가질 수 있다. IP/세션/locker별 rate limit은 예약, 비밀번호 검증, download token 발급에서 모두 적용한다.

### CloudFront 보안 경계

현재 prod/dev 버킷에는 OAC가 연결된 자산 CDN이 존재한다. Temp Storage 파일을 기존 CDN의 넓은 `/*` read 경로에 남기면 raw object key로 다운로드 보호를 우회할 수 있다.

따라서 전용 Download CloudFront만 `temp-storage/*`를 읽게 하고, 기존 CDN은 해당 prefix를 명시적으로 차단한다. S3는 Public Access Block을 유지하며, Edge가 검증·URI rewrite한 요청만 OAC로 S3에 도달한다.

### 공유 WebSocket

기존 collaboration WebSocket을 transport로 사용한다. 단, Hocuspocus/Yjs 협업 payload와 섞지 않고 `temp-storage` 채널에서 다음 공개 이벤트만 broadcast한다.

```text
TEMP_STORAGE_RESERVED
TEMP_STORAGE_OCCUPIED
TEMP_STORAGE_EMPTY
```

파일명, object key, password hash, reservation token, download token은 이벤트에 포함하지 않는다. 재연결은 `GET /api/temp-storage` 전체 상태 조회로 복구한다.

### Valkey 장애 허용

공유 단일 Valkey의 eviction 또는 장애로 보관함 상태·download token·삭제 대기 정보가 유실될 수 있다. 이 기능은 상태 reconciliation이나 전용 CloudWatch 알람을 추가하지 않는다. S3 Lifecycle은 유실된 상태를 복원하지 않으며, 남은 `temp-storage/` object의 최종 삭제 안전망만 제공한다.

## 구현 시에도 유지해야 하는 필수 조건

* 예약, complete, 만료, download consume은 `lockerId`뿐 아니라 `uploadId`와 관련 token을 비교하는 Redis Lua CAS여야 한다.
* S3 CORS는 기존 PUT 업로드를 보존하고 Temp Storage Presigned POST를 추가해야 한다.
* 버전 관리가 활성화된 버킷의 Lifecycle에는 current expiration뿐 아니라 noncurrent version expiration과 delete marker 정리가 포함돼야 한다.
* Lambda@Edge는 `us-east-1`의 번호 버전 함수이며 VPC·환경 변수·arm64를 지원하지 않는다. Edge-to-Spring 인증 방식은 이 제약 안에서 배포해야 한다.
* 다운로드 응답은 attachment로 고정하고 `nosniff`를 적용한다.

## 검증 기준

1. 같은 보관함의 동시 예약은 하나만 성공한다.
2. 한 세션은 보관함을 둘 이상 예약 또는 점유할 수 없다.
3. 여러 파일의 실제 S3 HeadObject 합계가 100 MiB를 넘으면 complete가 실패한다.
4. 하나의 다운로드 세션에서 Range 재개가 동작하고, 세 번째 새 다운로드 세션은 `410 GONE`이다.
5. raw S3 URL과 기존 자산 CDN의 `temp-storage/*` 접근은 거절된다.
6. WebSocket 재연결 뒤 REST 상태와 UI 상태가 일치한다.
