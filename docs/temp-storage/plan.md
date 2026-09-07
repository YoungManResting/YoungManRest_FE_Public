# Temp Storage 기획 및 기술 설계 문서

## 1. 개요

`Temp Storage`는 웹페이지상에 제공되는 **20개의 임시 디지털 파일 보관함**을 이용하여 사용자가 파일을 일시적으로 보관하고, 비밀번호를 알고 있는 다른 사용자가 해당 파일을 **1회만 다운로드**할 수 있도록 제공하는 기능이다.

각 보관함은 하나의 파일만 저장할 수 있으며 다음 조건을 가진다.

* 보관함 개수: **20개**
* 보관함 번호: **1 ~ 20**
* 보관함당 최대 파일 크기: **100MB**
* 보관 가능 시간: **업로드 완료 후 10분**
* 다운로드 횟수: **1회**
* 파일 다운로드가 시작되거나 10분이 경과하면 보관함을 비운다.
* 실제 파일은 AWS S3에 저장한다.
* 파일 업로드/다운로드 트래픽은 가능한 한 Spring 서버를 통과시키지 않는다.
* Redis를 보관함 실시간 상태 및 일회성 토큰 관리에 활용한다.
* WebSocket을 통해 보관함 상태 변경을 실시간으로 클라이언트에 전달한다.
* 주요 사용 기록은 기존 DB에 영구 로그로 저장한다.

---

# 2. 사용 AWS 리소스

## Development

```text
S3 Bucket
youngmanrested-dev
```

## Production

```text
S3 Bucket
youngmanrested-prod
```

보관함별 S3 Prefix는 다음 구조를 사용한다.

```text
/temp-storage/1/
/temp-storage/2/
/temp-storage/3/
...
/temp-storage/20/
```

실제 Object Key에는 업로드마다 UUID를 추가한다.

예:

```text
temp-storage/1/550e8400-e29b-41d4-a716-446655440000
temp-storage/2/a37cc22f-69aa-4de5-8e44-f2023c350103
```

즉 다음과 같은 형태를 사용한다.

```text
temp-storage/{lockerId}/{uploadId}
```

### UUID를 사용하는 이유

동일한 보관함이 반복적으로 사용되더라도 기존 파일 삭제 작업과 새로운 파일이 충돌하는 것을 방지하기 위함이다.

다음과 같이 원본 파일명을 S3 Key로 직접 사용하지 않는다.

```text
X temp-storage/1/보고서최종.zip
```

대신:

```text
O temp-storage/1/{UUID}
```

를 사용하고 원본 파일명은 Redis metadata에서 관리한다.

---

# 3. 전체 시스템 구성

```text
                         ┌──────────────┐
                         │   Next.js    │
                         └──────┬───────┘
                                │
                    REST API / WebSocket
                                │
                         ┌──────▼───────┐
                         │    Spring    │
                         └───┬─────┬────┘
                             │     │
                     metadata│     │history
                             │     │
                       ┌─────▼──┐ ┌▼──────┐
                       │ Redis  │ │  DB   │
                       └────────┘ └───────┘


UPLOAD

Browser
   │
   │ S3 Presigned POST
   ▼
Private S3


DOWNLOAD

Browser
   │
   │ Single-use URL
   ▼
CloudFront
   │
   ▼
Lambda@Edge
   │
   │ Token validation
   ▼
Spring
   │
   ▼
Redis GETDEL
   │
   │ ALLOW
   ▼
CloudFront
   │
   │ OAC
   ▼
Private S3
   │
   ▼
CloudFront
   │
   ▼
Browser
```

---

# 4. 핵심 설계 원칙

## 4.1 파일 데이터는 Spring 서버를 통과시키지 않는다

업로드:

```text
Browser → S3
```

다운로드:

```text
S3 → CloudFront → Browser
```

Spring은 다음 기능만 담당한다.

* 보관함 상태 관리
* 비밀번호 검증
* Presigned Upload 생성
* 파일 metadata 검증
* 다운로드 token 생성
* 다운로드 token consume
* 로그 기록
* S3 삭제 요청

따라서 100MB 파일을 업로드하거나 다운로드하더라도 Spring 서버의 네트워크 대역폭을 직접 소비하지 않는다.

---

# 5. 보관함 상태

보관함은 다음 상태를 가진다.

```text
EMPTY
  │
  │ 사용자가 업로드 시작
  ▼
RESERVED
  │
  │ S3 Upload 완료
  ▼
OCCUPIED
  │
  ├───────────────┐
  │               │
10분 경과      다운로드 시작
  │               │
  ▼               ▼
EXPIRED         CONSUMED
  │               │
  └───────┬───────┘
          ▼
        EMPTY
```

## 상태 정의

### EMPTY

사용 가능한 보관함.

### RESERVED

사용자가 보관함을 선택하고 파일 업로드를 진행하고 있는 상태.

동시에 여러 사용자가 같은 보관함을 점유하지 못하도록 Redis를 이용하여 원자적으로 선점한다.

### OCCUPIED

파일 업로드 및 검증이 정상적으로 완료된 상태.

이 시점부터 **10분 보관 시간이 시작된다.**

### CONSUMED

다운로드 URL이 처음 사용되어 다운로드 권한이 소비된 상태.

사용자 UI에서는 즉시 `EMPTY`로 처리한다.

### EXPIRED

10분이 경과하여 만료된 상태.

S3 Object 삭제 후 `EMPTY`로 변경한다.

---

# 6. Redis 설계

Redis를 Temp Storage의 **실시간 Source of Truth**로 사용한다.

DB를 실시간 보관함 상태 관리 용도로 사용하지 않는다.

예:

```text
temp-storage:locker:1
temp-storage:locker:2
...
temp-storage:locker:20
```

저장 정보 예:

```json
{
  "status": "OCCUPIED",
  "uploadId": "550e8400-e29b-41d4-a716-446655440000",
  "objectKey": "temp-storage/1/550e8400-e29b-41d4-a716-446655440000",
  "originalFileName": "report.zip",
  "fileSize": 52428800,
  "contentType": "application/zip",
  "passwordHash": "...",
  "createdAt": 1788750000000,
  "expiresAt": 1788750600000
}
```

비밀번호 원문은 절대 Redis에 저장하지 않는다.

```text
password
    ↓
Argon2 / BCrypt
    ↓
passwordHash
```

형태로 저장한다.

---

# 7. 보관함 선점

사용자가 비어 있는 보관함을 선택하면 Spring에서 Redis를 통해 해당 보관함을 원자적으로 선점한다.

```text
EMPTY
  ↓
RESERVED
```

동시에 여러 사용자가 요청하더라도 한 사용자만 성공하도록 구현한다.

Redis Lua Script 또는 `SET NX` 등의 원자적 연산을 사용한다.

예약 상태에는 짧은 TTL을 설정한다.

예:

```text
TEMP_STORAGE_RESERVATION_TTL = 3분
```

사용자가 파일 업로드를 시작하고 페이지를 닫는 등의 상황에서도 보관함이 영구적으로 잠기는 것을 방지한다.

---

# 8. 파일 업로드

## 8.1 업로드 요청

사용자가 파일을 선택하면 Next.js에서 다음 정보를 얻는다.

```text
File.name
File.size
File.type
```

Spring API 호출:

```http
POST /api/temp-storage/{lockerId}/upload
```

예:

```json
{
  "fileName": "report.zip",
  "fileSize": 52428800,
  "contentType": "application/zip",
  "password": "1234"
}
```

---

# 9. 최대 파일 크기 제한

보관함당 최대 파일 크기는:

```text
100MB
```

로 제한한다.

기준:

```text
100 × 1024 × 1024
= 104,857,600 bytes
```

### 1차 검증

Spring에서 사용자가 전달한 `fileSize`를 검사한다.

```text
fileSize > 104857600
→ Reject
```

### 2차 검증

가능하면 **S3 Presigned POST Policy의 `content-length-range` 조건**을 사용하여 S3에서도 최대 크기를 강제한다.

```text
0 ~ 104857600 bytes
```

프론트에서 전달하는 `fileSize`는 조작 가능하므로 프론트 정보만 신뢰하지 않는다.

---

# 10. Presigned Upload

파일 업로드에는 **S3 Presigned POST 또는 Presigned PUT**을 사용한다.

100MB 제한을 S3 레벨에서도 적용하기 쉽기 때문에 Presigned POST를 우선 고려한다.

> CloudFront는 다운로드 CDN 용도로 사용하며 업로드는 CloudFront를 거치지 않는다.

업로드 경로:

```text
Browser
   │
   │ Presigned Upload
   ▼
S3
```

Spring이 생성하는 S3 Object Key:

```text
temp-storage/{lockerId}/{uploadId}
```

---

# 11. 업로드 완료 검증

Browser가 S3 업로드를 완료하면:

```http
POST /api/temp-storage/{lockerId}/complete
```

를 호출한다.

Spring은 클라이언트의 "업로드 완료" 응답을 그대로 신뢰하지 않는다.

S3 `HeadObject`를 호출하여 실제 파일을 검증한다.

검증 내용:

```text
Object 존재 여부
실제 Content-Length
Content-Type
ETag
```

그리고:

```text
actualSize <= 100MB
```

인지 확인한다.

정상인 경우:

```text
RESERVED
   ↓
OCCUPIED
```

로 변경한다.

그리고:

```text
expiresAt = uploadCompletedAt + 10분
```

으로 설정한다.

---

# 12. 10분 자동 만료

Redis Sorted Set을 이용하여 만료 예정 보관함을 관리한다.

예:

```text
temp-storage:expiration
```

member:

```text
{lockerId}:{uploadId}
```

score:

```text
expiresAt timestamp
```

예:

```text
ZADD temp-storage:expiration
1788750600000
1:550e8400...
```

Spring Scheduler가 주기적으로 만료 항목을 확인한다.

예:

```text
1초 단위
```

처리:

```text
expiresAt <= NOW
        ↓
Redis 보관함 만료 처리
        ↓
WebSocket EMPTY 이벤트
        ↓
S3 DeleteObject
        ↓
DB 만료 로그 기록
```

S3 삭제 실패 시에는 별도의 Retry 대상으로 관리한다.

---

# 13. 다운로드 인증

사용자가 사용 중인 보관함을 선택하고 비밀번호를 입력한다.

```http
POST /api/temp-storage/{lockerId}/download
```

예:

```json
{
  "password": "1234"
}
```

Spring은:

1. 보관함 존재 확인
2. 만료 여부 확인
3. 비밀번호 Hash 검증
4. 다운로드 Token 생성

을 수행한다.

Token은 충분히 긴 랜덤 값을 사용한다.

예:

```text
256-bit secure random token
```

Redis:

```text
temp-storage:download:{token}
```

예:

```json
{
  "lockerId": 1,
  "uploadId": "550e8400...",
  "objectKey": "temp-storage/1/550e8400..."
}
```

Token TTL:

```text
30~60초
```

사용자에게 다음 URL을 반환한다.

```text
https://download.example.com/d/{token}
```

---

# 14. 1회 다운로드

## 목표

다운로드 URL은 **처음 한 번만 사용할 수 있다.**

다음 요청은 실패해야 한다.

```text
1번째 요청 → ALLOW
2번째 요청 → DENY
3번째 요청 → DENY
```

개발자도구에서 URL을 복사하더라도 최초 사용 후 재사용할 수 없어야 한다.

---

# 15. CloudFront + Lambda@Edge

CloudFront Distribution의 Temp Storage Download Behavior에 **Viewer Request Lambda@Edge**를 연결한다.

```text
Browser
   │
GET /d/{token}
   │
   ▼
CloudFront
   │
Viewer Request
   ▼
Lambda@Edge
```

Lambda@Edge는 Token을 추출한 후 Spring의 내부 인증 API를 호출한다.

예:

```http
POST /internal/temp-storage/download/consume
```

Lambda@Edge에서 VPC 내부 Redis에 직접 접근하지 않는다.

구조:

```text
Lambda@Edge
      │
      │ HTTPS
      ▼
Spring
      │
      ▼
Redis
```

---

# 16. Redis Single-use 처리

Spring에서는 다음 Redis 명령을 사용한다.

```text
GETDEL temp-storage:download:{token}
```

`GETDEL`은 조회와 삭제를 원자적으로 처리한다.

따라서 동시에 여러 요청이 들어와도:

```text
Request A → metadata 반환 → ALLOW
Request B → nil → DENY
Request C → nil → DENY
```

가 된다.

최초 요청만 다운로드가 허용된다.

---

# 17. 다운로드 정의

본 서비스에서 **1회 다운로드**는 다음 의미로 정의한다.

> 정상적인 파일 수신 완료 여부가 아니라 다운로드 URL의 최초 사용, 즉 최초 다운로드 시도 1회를 의미한다.

따라서 최초 요청이 네트워크 문제 등으로 중단되더라도 Token은 이미 소비된 것으로 간주한다.

재다운로드는 허용하지 않는다.

이는 Temp Storage의 보안 및 단순한 상태 관리를 위한 의도된 정책이다.

---

# 18. CloudFront → S3

Token 검증이 성공하면 Lambda@Edge에서 요청을 허용하고 CloudFront가 Private S3 Object를 가져온다.

```text
CloudFront
    │
    │ OAC
    ▼
Private S3
```

S3 Bucket은 Public Access를 차단한다.

```text
Block Public Access = ON
```

다운로드는 CloudFront OAC를 통해서만 가능하도록 Bucket Policy를 설정한다.

따라서 실제 Object Key를 알아내더라도:

```text
https://bucket.s3.amazonaws.com/temp-storage/1/xxx
```

직접 접근하면:

```text
403 AccessDenied
```

가 발생해야 한다.

---

# 19. CloudFront Cache

Temp Storage 파일은 민감한 임시 파일일 가능성이 있으므로 초기 구현에서는 해당 Behavior의 CloudFront Cache를 비활성화하는 것을 권장한다.

```text
Cache Policy
CachingDisabled
```

필요한 경우 추후 성능 및 비용을 검토하여 변경한다.

---

# 20. 다운로드 후 보관함 처리

Token을 최초 Consume한 순간 서비스 상에서는 해당 보관함을 즉시 비운다.

```text
OCCUPIED
   ↓
CONSUMED
   ↓
EMPTY
```

즉 다른 사용자는 즉시 해당 보관함을 다시 사용할 수 있다.

WebSocket:

```json
{
  "type": "TEMP_STORAGE_EMPTY",
  "lockerId": 1
}
```

를 broadcast 한다.

---

# 21. 다운로드 후 S3 파일 삭제

Token Consume 직후 S3 Object를 바로 삭제하면 CloudFront가 아직 Origin 요청을 시작하기 전에 Object가 삭제되는 Race Condition이 발생할 수 있다.

따라서:

```text
논리적 삭제
```

와:

```text
물리적 S3 삭제
```

를 분리한다.

### 논리적 삭제

다운로드 최초 요청 시 즉시:

```text
Locker → EMPTY
Token → 삭제
```

### 물리적 삭제

짧은 Grace Period 이후 비동기로 S3 Object를 삭제한다.

예:

```text
DOWNLOAD_DELETE_GRACE_SECONDS = 60~120초
```

삭제 예정 Object 역시 Redis Sorted Set 또는 별도의 Cleanup Queue로 관리한다.

S3 직접 접근이 차단되어 있고 Download Token도 이미 소멸했기 때문에 Grace Period 동안에도 사용자가 해당 파일을 다시 다운로드할 수는 없다.

---

# 22. WebSocket

현재 사용 중인 WebSocket을 이용하여 보관함 상태를 실시간으로 갱신한다.

주요 이벤트:

```text
TEMP_STORAGE_RESERVED
TEMP_STORAGE_OCCUPIED
TEMP_STORAGE_EMPTY
```

예:

```json
{
  "type": "TEMP_STORAGE_OCCUPIED",
  "lockerId": 7,
  "expiresAt": 1788750600000
}
```

10분 Countdown을 WebSocket으로 1초마다 전송하지 않는다.

클라이언트가:

```text
expiresAt - Date.now()
```

를 이용하여 자체적으로 Countdown을 표시한다.

WebSocket 재연결 시에는 REST API로 전체 보관함 상태를 다시 동기화한다.

```http
GET /api/temp-storage
```

---

# 23. 파일 정보 노출 정책

보관함 목록에서는 최소한의 정보만 공개한다.

예:

```json
{
  "lockerId": 1,
  "status": "OCCUPIED",
  "expiresAt": 1788750600000
}
```

보관함에 저장된 파일명은 개인정보 또는 민감 정보가 포함될 가능성이 있으므로 **비밀번호 인증 전에는 다른 사용자에게 노출하지 않는 것을 원칙으로 한다.**

---

# 24. DB 영구 로그

실시간 상태는 Redis에서 관리하지만 운영 추적 및 통계 목적으로 주요 이벤트를 기존 DB에 영구 기록한다.

예시 테이블:

```text
temp_storage_event_log
```

필드 예:

```text
id
locker_id
upload_id
event_type
file_size
content_type
file_extension
created_at
```

`event_type`:

```text
UPLOAD_COMPLETED
DOWNLOAD_CONSUMED
EXPIRED
DELETE_COMPLETED
DELETE_FAILED
UPLOAD_FAILED
```

필요할 경우:

```text
client_ip_hash
user_agent_hash
```

등을 저장할 수 있다.

단 다음 값은 DB에 영구 저장하지 않는다.

```text
비밀번호 원문
비밀번호 Hash
Download Token
파일 내용
```

원본 파일명 역시 운영상 반드시 필요하지 않다면 영구 로그에 저장하지 않는 것을 권장한다.

---

# 25. 주요 API

## 보관함 목록

```http
GET /api/temp-storage
```

---

## 업로드 시작

```http
POST /api/temp-storage/{lockerId}/upload
```

역할:

```text
보관함 선점
파일 크기 검증
비밀번호 Hash
Upload ID 생성
Presigned Upload 생성
```

---

## 업로드 완료

```http
POST /api/temp-storage/{lockerId}/complete
```

역할:

```text
S3 HeadObject
실제 파일 존재 확인
100MB 제한 확인
OCCUPIED 변경
10분 Timer 시작
WebSocket Broadcast
```

---

## 다운로드 요청

```http
POST /api/temp-storage/{lockerId}/download
```

역할:

```text
비밀번호 검증
One-time Token 생성
Download URL 반환
```

---

## Lambda@Edge Token Consume

```http
POST /internal/temp-storage/download/consume
```

역할:

```text
GETDEL token
다운로드 최초 사용 검증
보관함 CONSUMED 처리
WebSocket EMPTY
S3 삭제 예약
```

해당 API는 일반 사용자가 임의 호출할 수 없도록 별도의 Service Authentication을 적용한다.

---

# 26. 주요 Redis Key

```text
temp-storage:locker:{lockerId}
```

보관함 현재 상태.

```text
temp-storage:expiration
```

10분 만료 관리 Sorted Set.

```text
temp-storage:download:{token}
```

1회 다운로드 Token.

```text
temp-storage:pending-delete
```

S3 삭제 예정 Object 관리.

---

# 27. 예외 처리

## 동일 보관함 동시 업로드

Redis atomic operation으로 최초 사용자만 성공.

```text
409 CONFLICT
```

---

## 100MB 초과

```text
413 PAYLOAD_TOO_LARGE
```

S3 업로드 단계에서도 차단한다.

---

## 잘못된 비밀번호

```text
401 / 403
```

무차별 대입 방지를 위해 Redis 기반 Rate Limit 적용을 고려한다.

---

## 이미 다운로드한 Token

```text
410 GONE
```

---

## 10분 만료

```text
410 GONE
```

---

## Upload 중 브라우저 종료

RESERVED TTL 만료 후 자동 복구한다.

부분적으로 생성된 S3 Object가 존재하는 경우 Cleanup Worker가 삭제한다.

---

## S3 삭제 실패

즉시 사용자에게 보관함을 다시 노출하지 않고 논리적으로는 EMPTY 상태를 유지한다.

삭제 작업만 Retry Queue / Redis Sorted Set에 넣어 재시도한다.

---

# 28. S3 Lifecycle Safety Net

Spring Cleanup 작업에 장애가 발생하여 S3 Object가 삭제되지 못하는 상황에 대비해 S3 Lifecycle Rule을 추가한다.

예:

```text
prefix:
temp-storage/

Expiration:
1 day
```

10분 삭제의 주 기능으로 Lifecycle을 사용하지 않고 **고아 파일 제거용 최종 Safety Net**으로만 사용한다.

---

# 29. 환경 설정값

예:

```text
TEMP_STORAGE_LOCKER_COUNT=20

TEMP_STORAGE_MAX_FILE_SIZE=104857600

TEMP_STORAGE_RETENTION_SECONDS=600

TEMP_STORAGE_RESERVATION_SECONDS=180

TEMP_STORAGE_DOWNLOAD_TOKEN_SECONDS=60

TEMP_STORAGE_DOWNLOAD_DELETE_GRACE_SECONDS=120
```

환경별 Bucket:

```text
DEV
youngmanrested-dev

PROD
youngmanrested-prod
```

---

# 30. 구현 우선순위

## Phase 1 — 기본 보관함

* Redis Locker 상태
* 1~20 보관함 UI
* 보관함 선점
* WebSocket 상태 동기화

## Phase 2 — Upload

* S3 Presigned Upload
* 100MB 제한
* S3 HeadObject 검증
* 10분 Expiration

## Phase 3 — Download

* 비밀번호 검증
* One-time Token
* CloudFront
* OAC
* Lambda@Edge
* Redis GETDEL

## Phase 4 — Cleanup

* 다운로드 후 S3 삭제
* 10분 만료 삭제
* Retry 처리
* S3 Lifecycle Safety Net

## Phase 5 — 운영 기능

* DB Event Log
* Rate Limit
* 모니터링
* CloudWatch Alert
* 삭제 실패 추적

---

# 31. 최종 정책 요약

| 항목         | 정책                         |
| ---------- | -------------------------- |
| 보관함 개수     | 20개                        |
| 파일 개수      | 보관함당 1개                    |
| 최대 파일 크기   | 100MB                      |
| 저장 시간      | 업로드 완료 후 10분               |
| 업로드        | Browser → S3 Presigned     |
| 다운로드       | S3 → CloudFront → Browser  |
| 다운로드 제한    | Token당 최초 1회               |
| 1회 판정      | Redis `GETDEL`             |
| 다운로드 인증    | Lambda@Edge Viewer Request |
| S3 접근      | Private + CloudFront OAC   |
| 실시간 상태     | Redis                      |
| 실시간 UI 동기화 | WebSocket                  |
| 영구 기록      | 기존 DB Event Log            |
| 다운로드 후 보관함 | 즉시 EMPTY                   |
| 다운로드 후 S3  | Grace Period 이후 삭제         |
| 만료 후 S3    | 즉시 Cleanup                 |
| 장애 대비      | S3 Lifecycle 1일            |

---

# 32. 최종 목표 구조

```text
                    ┌──────────────┐
                    │   Next.js    │
                    └──────┬───────┘
                           │
                           ▼
                    ┌──────────────┐
                    │    Spring    │
                    └───┬──────┬───┘
                        │      │
                        ▼      ▼
                     Redis     DB


UPLOAD

Next.js
   │
   │ Presigned Upload
   ▼
Private S3


DOWNLOAD

Next.js
   │
   │ one-time URL
   ▼
CloudFront
   │
   ▼
Lambda@Edge
   │
   │ Token Consume
   ▼
Spring
   │
   ▼
Redis GETDEL
   │
   │ ALLOW
   ▼
CloudFront
   │
   │ OAC
   ▼
Private S3
   │
   ▼
CloudFront
   │
   ▼
사용자
```

이 구조를 통해 **Spring 서버의 파일 트래픽 부담 없이 S3/CloudFront를 활용하면서, Redis 기반으로 보관함 상태 및 다운로드 1회성을 제어하는 임시 파일 보관 서비스**를 구현한다.
