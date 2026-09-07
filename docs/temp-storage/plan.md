# Temp Storage 기획 및 기술 설계 문서

## 1. 확정 정책

`Temp Storage`는 비로그인 사용자가 20개의 임시 보관함 중 하나에 파일을 올리고, 보관함 번호와 비밀번호를 전달해 파일을 받는 서비스다.

| 항목 | 확정 정책 |
| --- | --- |
| 보관함 | 1 ~ 20, 보관함당 파일 1개 이상 |
| 용량 | 파일별이 아닌 **보관함 내 파일 총합** 100 MiB (`104857600` bytes) 이하 |
| 보관 시간 | 모든 파일의 업로드 완료 시점부터 10분 |
| 다운로드 | 업로드 1건당 **다운로드 세션 최대 2회** |
| 다운로드 세션 | 한 번의 사용자 다운로드 시작과 그 Range/재개 요청 묶음. HTTP 요청 수가 아니다. |
| 익명 이용 | 허용. 비로그인 세션은 동시에 보관함 하나만 예약 또는 점유 가능 |
| 악용 방지 | 업로드 예약·비밀번호 검증·다운로드 URL 발급에 IP/세션/보관함 기준 rate limit 적용 |
| 업로드 | Browser → S3 Presigned POST. Spring은 파일 바이트를 중계하지 않는다. |
| 다운로드 | Browser → 전용 Download CloudFront → Lambda@Edge → Private S3 |
| 상태 전달 | 기존 collaboration WebSocket을 공용화해 `temp-storage` 채널로 전달 |
| 장애 정책 | 공유 Valkey 장애와 상태 유실은 허용한다. reconciliation 및 별도 알람은 구현하지 않는다. |

비밀번호는 현재 UI와 같은 6자리 숫자를 사용한다. Redis와 DB에는 원문을 저장하지 않고 Argon2 또는 BCrypt 해시만 보관한다.

## 2. AWS 리소스와 접근 경계

| 환경 | 업로드 버킷 | 기존 자산 CDN | Temp Storage 다운로드 |
| --- | --- | --- | --- |
| Development | `youngmanrested-dev` | `dev.cdn.쉬었음.com` | 개발용 전용 Download CloudFront |
| Production | `youngmanrested-prod` | `cdn.쉬었음.com` | 운영용 전용 Download CloudFront |

파일 키는 원본 이름을 쓰지 않는다.

```text
temp-storage/{lockerId}/{uploadId}/{fileId}
```

예시:

```text
temp-storage/7/550e8400-e29b-41d4-a716-446655440000/9f0a0789-5535-4b06-bbca-9b7b7227f038
```

`uploadId`와 `fileId`는 각각 UUID다. 기존 보관함의 늦은 삭제 작업과 새 보관함 파일이 충돌하지 않는다.

두 버킷은 Block Public Access를 유지하고, S3 직접 URL은 항상 거부돼야 한다. 특히 기존 자산 CDN은 `temp-storage/*`를 제공하면 안 된다. 기존 CDN 배포의 넓은 S3 읽기 권한은 이 prefix에서 명시적으로 차단하고, 전용 Download CloudFront의 OAC만 `temp-storage/*`를 읽게 한다.

전용 Download CloudFront는 다음을 사용한다.

* 별도로 확정할 다운로드 전용 별칭과 ACM 인증서
* Private S3 origin + OAC
* `/d/*`, `/file/*`만 허용하는 behavior
* CachingDisabled
* Viewer Request Lambda@Edge
* `Content-Disposition: attachment`, `X-Content-Type-Options: nosniff`

Lambda@Edge는 `us-east-1`의 번호 버전 함수로 배포한다. VPC·환경 변수·arm64를 사용할 수 없으므로 Spring consume API의 서비스 인증과 배포 방식은 Edge 제약 안에서 별도로 구현한다. Edge 함수나 URL에 장기 비밀을 하드코딩하지 않는다.

## 3. 전체 흐름

```text
                 REST API                         collaboration WebSocket
Browser ─────────────────────> Spring ─────────────────────────────────> Browser
                                  │
                                  ├────────────────────> Valkey
                                  └────────────────────> PostgreSQL event log

UPLOAD
Browser ── Presigned POST ──> Private S3

DOWNLOAD
Browser ── /d/{token} ──> Download CloudFront ──> Lambda@Edge
                                                       │
                                                       ├──> Spring consume API ──> Valkey
                                                       └──> OAC ──> Private S3
```

Spring은 예약, S3 POST 정책 생성, HeadObject 검증, 세션 수 차감, 정리 요청과 로그만 담당한다. 파일 업로드·다운로드 바이트는 Spring을 통과하지 않는다.

## 4. 상태와 세션 제한

```text
EMPTY ── reserve ──> RESERVED ── complete ──> OCCUPIED
  ▲                         │                    │
  │                    reservation TTL       10분 만료
  └─────────────────────────┴────────────────────┘

OCCUPIED (remainingDownloadCount: 2)
  └── 다운로드 세션 발급 ──> OCCUPIED (1)
  └── 두 번째 세션 발급 ──> EMPTY
```

두 번째 다운로드 세션이 발급되면 목록상 보관함은 즉시 `EMPTY`로 돌아가 새 업로드를 받을 수 있다. 이미 발급된 다운로드 세션은 짧은 활성 시간 동안 기존 UUID 파일을 계속 받을 수 있다. 새 업로드는 다른 UUID 경로를 쓰므로 이전 파일의 지연 삭제와 충돌하지 않는다.

각 상태 변경은 `lockerId`, `uploadId`, `reservationToken` 또는 download session ID를 함께 비교하는 Redis Lua CAS로 처리한다. 오래된 complete, 만료, 삭제 요청이 새 보관함 상태를 바꾸면 안 된다.

익명 세션 정책은 다음과 같다.

* `RESERVED` 또는 `OCCUPIED` 보관함이 하나 있으면 같은 세션의 새 예약을 `409 CONFLICT`로 거절한다.
* 예약 TTL은 3분이다. 만료되면 해당 세션의 예약 연결도 해제한다.
* 세션 쿠키를 지워 제한을 우회할 수 있으므로 IP 기준 rate limit을 함께 적용한다.
* 업로드 예약, upload complete, 비밀번호 실패, 다운로드 세션 발급에 각각 독립된 rate limit을 둔다.

## 5. Redis 데이터

```text
temp-storage:locker:{lockerId}
temp-storage:session:{sessionId}
temp-storage:expiration
temp-storage:download:{token}
temp-storage:download-session:{downloadSessionId}
```

`temp-storage:locker:{lockerId}` 예시는 다음과 같다.

```json
{
  "status": "OCCUPIED",
  "uploadId": "550e8400-e29b-41d4-a716-446655440000",
  "reservationToken": "...",
  "files": [
    {
      "fileId": "9f0a0789-5535-4b06-bbca-9b7b7227f038",
      "objectKey": "temp-storage/7/550e8400-e29b-41d4-a716-446655440000/9f0a0789-5535-4b06-bbca-9b7b7227f038",
      "originalFileName": "report.zip",
      "fileSize": 52428800,
      "contentType": "application/zip"
    }
  ],
  "totalFileSize": 52428800,
  "passwordHash": "...",
  "remainingDownloadCount": 2,
  "expiresAt": 1788750600000
}
```

원본 파일명은 비밀번호 검증 전 목록 응답에 포함하지 않는다. DB 이벤트 로그에도 비밀번호 원문·해시·다운로드 token·파일 내용은 저장하지 않는다.

Valkey는 공유 단일 노드다. 장애·eviction으로 상태, token, 삭제 대기 정보가 유실될 수 있으며 이 기능은 이를 복구하거나 감시하지 않는다. S3 Lifecycle은 상태 복구가 아니라 남은 파일의 최종 삭제 안전망이다.

### DB 영구 로그

실시간 상태와 다운로드 권한은 Valkey에만 두되, 운영 추적용 이벤트는 기존 DB의 `temp_storage_event_log`에 기록한다.

```text
id, locker_id, upload_id, event_type, total_file_size,
file_count, client_ip_hash, user_agent_hash, created_at
```

이벤트는 `UPLOAD_COMPLETED`, `DOWNLOAD_SESSION_STARTED`, `EXPIRED`, `DELETE_REQUESTED`, `UPLOAD_FAILED`를 사용한다. 원본 파일명, 비밀번호 원문·hash, reservation token, download token, 파일 내용은 저장하지 않는다.

## 6. 업로드

### 6.1 예약과 Presigned POST 발급

```http
POST /api/temp-storage/{lockerId}/reserve
```

```json
{
  "password": "123456",
  "files": [
    { "fileName": "report.zip", "fileSize": 52428800, "contentType": "application/zip" },
    { "fileName": "notes.pdf", "fileSize": 1048576, "contentType": "application/pdf" }
  ]
}
```

Spring은 파일 목록이 비어 있지 않은지, 각 파일명/타입이 유효한지, 모든 `fileSize`의 합이 100 MiB 이하인지 검증한다. 원자적으로 `EMPTY → RESERVED` 전환에 성공한 경우에만 `reservationToken`, `uploadId`, 파일별 고정 object key와 Presigned POST form fields를 반환한다.

S3 POST policy에는 파일별 고정 key, 만료, `content-length-range` 및 허용 content type 조건을 포함한다. 클라이언트가 보내는 용량·MIME 정보는 신뢰하지 않는다.

브라우저는 form data로 S3에 직접 POST한다. 두 버킷 CORS는 현존 community 이미지 업로드의 `PUT`을 유지하면서 Temp Storage를 위한 `POST`와 필요한 `Content-Type`, `ETag` 응답 헤더를 허용해야 한다. 허용 Origin은 실제 웹 환경별 origin만 사용한다.

### 6.2 업로드 완료

```http
POST /api/temp-storage/{lockerId}/complete
```

```json
{ "reservationToken": "..." }
```

Spring은 예약과 token을 CAS로 확인하고, 모든 예정 key를 `HeadObject`로 검증한다. 모든 object가 존재하고 실제 총 용량이 100 MiB 이하이며 content type이 정책과 일치해야 한다. 성공하면 `RESERVED → OCCUPIED`, `remainingDownloadCount = 2`, `expiresAt = 완료 시각 + 10분`으로 전환하고 만료 sorted set에 추가한다.

## 7. 다운로드 세션

### 7.1 비밀번호 확인과 token 발급

```http
POST /api/temp-storage/{lockerId}/download
```

```json
{ "password": "123456" }
```

비밀번호가 맞고 `remainingDownloadCount > 0`이면 Spring은 256-bit 임시 download token을 생성해 30~60초 TTL로 Redis에 둔다. 이 token은 다운로드 세션을 시작하기 위한 단발 URL에만 쓰인다.

```text
https://{download-domain}/d/{token}
```

### 7.2 Edge consume과 2회 제한

`/d/{token}`의 첫 Viewer Request에서 Lambda@Edge는 Spring consume API를 호출한다. Spring은 Lua CAS로 token을 소비하고, 정확히 한 번 `remainingDownloadCount`를 차감한다.

성공 시 Edge는 새 `downloadSessionId`와 짧은 Secure/HttpOnly cookie를 사용해 `/file/{downloadSessionId}`로 전환한다. `/file/*`의 Edge 검증은 cookie와 session ID가 일치하는 경우에만 S3의 실제 UUID key로 rewrite한다.

이 구조에서 한 download session의 Range 요청과 네트워크 재개는 같은 session으로 통과하며, 추가 다운로드 세션 수를 차감하지 않는다. session TTL이 끝난 뒤 재개는 불가하다. 세 번째 새 다운로드 세션은 `410 GONE`이다.

두 번째 세션 발급 뒤에는 보관함을 목록상 비우고, 기존 파일 삭제는 해당 업로드의 활성 download session TTL이 끝난 뒤 실행한다. 파일은 CloudFront cache에 남기지 않는다.

## 8. WebSocket 공용화

기존 `collab.쉬었음.com` collaboration WebSocket에 Temp Storage 전용 논리 채널을 추가한다. Hocuspocus/Yjs 문서 협업 메시지와 Temp Storage 이벤트를 같은 payload로 섞지 않는다.

```text
channel: temp-storage
events: TEMP_STORAGE_RESERVED, TEMP_STORAGE_OCCUPIED, TEMP_STORAGE_EMPTY
```

이벤트에는 `lockerId`, 공개 가능한 `status`, `expiresAt`만 포함한다. 파일명·비밀번호 hash·object key·download token은 어떤 WebSocket 메시지에도 포함하지 않는다. 클라이언트는 Countdown을 `expiresAt - Date.now()`로 표시하고, 연결/재연결 시 `GET /api/temp-storage`로 전체 상태를 다시 동기화한다.

공용화에는 frontend뿐 아니라 backend의 publish 계약과 collaboration-server의 채널 인증·broadcast 구현이 필요하다.

## 9. 만료와 S3 정리

Spring scheduler는 `temp-storage:expiration`에서 만료된 `(lockerId, uploadId)`를 claim하고, 현재 locker의 upload ID가 같은 경우에만 `EMPTY`로 바꾼다. 이후 해당 upload ID의 모든 S3 object를 best-effort로 삭제한다.

S3 버킷은 versioning이 켜져 있으므로 `temp-storage/` Lifecycle에는 current object expiration 1일, noncurrent version expiration 1일, expired object delete marker 제거를 둔다. multipart 업로드를 도입하면 incomplete multipart upload 중단도 추가한다.

Lifecycle은 10분 UX를 대체하지 않는다. Redis 장애와 best-effort 삭제 실패 뒤에 S3 객체를 최종 정리하는 역할만 한다.

## 10. API와 오류

| API | 역할 |
| --- | --- |
| `GET /api/temp-storage` | 20개 보관함의 공개 상태와 `expiresAt` 조회 |
| `POST /api/temp-storage/{lockerId}/reserve` | 세션 제한 검사, 예약, 파일별 Presigned POST 발급 |
| `POST /api/temp-storage/{lockerId}/complete` | token/CAS 확인, S3 HeadObject 검증, OCCUPIED 전환 |
| `POST /api/temp-storage/{lockerId}/download` | 비밀번호 확인, 단발 download token 발급 |
| Edge consume API | 단발 token 소비, 다운로드 세션 생성, 다운로드 횟수 원자적 차감 |

| 상황 | 응답 |
| --- | --- |
| 유효하지 않은 locker 또는 경쟁 예약 | `409 CONFLICT` |
| 같은 익명 세션의 두 번째 점유 | `409 CONFLICT` |
| 총 용량 100 MiB 초과 | `413 PAYLOAD_TOO_LARGE` |
| 예약 token 불일치 또는 만료 | `409 CONFLICT` 또는 `410 GONE` |
| 잘못된 비밀번호 및 rate limit 초과 | 세부 사유를 노출하지 않는 `401/403` 또는 `429` |
| 다운로드 횟수 소진, token/session 만료 | `410 GONE` |

## 11. 환경 설정값

```text
TEMP_STORAGE_LOCKER_COUNT=20
TEMP_STORAGE_MAX_TOTAL_FILE_SIZE=104857600
TEMP_STORAGE_RETENTION_SECONDS=600
TEMP_STORAGE_RESERVATION_SECONDS=180
TEMP_STORAGE_DOWNLOAD_TOKEN_SECONDS=60
TEMP_STORAGE_DOWNLOAD_SESSION_SECONDS=<별도 확정>
```

`TEMP_STORAGE_DOWNLOAD_SESSION_SECONDS`는 100 MiB 파일의 Range 재개를 허용할 수 있는 짧은 시간으로 정한다. 이 TTL이 끝나면 해당 다운로드 세션은 재개할 수 없다.

## 12. 구현 순서

1. 다중 파일·총합 100 MiB UI/API contract, 익명 세션 1보관함 제한, rate limit, Redis CAS를 구현한다.
2. Presigned POST, S3 CORS, HeadObject 검증, 10분 만료와 version-aware Lifecycle을 구성한다.
3. 기존 collaboration WebSocket의 `temp-storage` 채널과 재연결 REST 동기화를 구현한다.
4. 전용 Download CloudFront, OAC, 기존 CDN `temp-storage/*` 차단, Lambda@Edge의 2회 다운로드 세션을 배포한다.
5. 업로드 경쟁, 예약 만료, 총합 초과, 2개 세션의 Range 재개, 세 번째 다운로드 거절, raw S3/CDN 우회 거절을 통합 검증한다.

## 13. 최종 구조

```text
Browser ── REST ──> Spring ──> shared Valkey
                   └────────> PostgreSQL event log
   │
   ├── Presigned POST ──────> private S3 temp-storage/
   │
   └── /d/{token} ─────────> dedicated Download CloudFront
                                  └── Lambda@Edge ──> Spring consume
                                         └── OAC ──> private S3

Browser <── temp-storage events ── existing collaboration WebSocket
```
