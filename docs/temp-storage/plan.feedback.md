
• ## 검토 결과

  설계 방향은 좋지만, 현재 프로덕션 구성에서 바로 구현하기에는 P0 보완이 필요합니다. 특히 “여러 파일 업로드” 정책 충돌, 익명 업로드 악용
  방지, 다운로드 1회성의 전송 안정성이 핵심입니다.

   우선순위    검토 항목         권고
  ━━━━━━━━━━  ━━━━━━━━━━━━━━━━  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   P0          파일 정책 충돌    문서는 보관함당 파일 1개지만, 현재 UI는 여러 파일을 누적합니다. 파일당 100MB가 아니라 보관함 총합
                                 100MB / 파일 수 제한으로 문서를 통일하세요.
  ──────────  ────────────────  ─────────────────────────────────────────────────────────────────────────────────────────────────────────
   P0          업로드 악용       로그인 없는 20개 보관함은 쉽게 모두 점유될 수 있습니다. 선점·Presign 발급 API부터 IP/세션 기준 rate
                                 limit, 동시 예약 수 제한, 필요 시 Turnstile을 적용해야 합니다. Rate limit을 Phase 5가 아닌 Phase 1로 옮
                                 기는 게 맞습니다.
  ──────────  ────────────────  ─────────────────────────────────────────────────────────────────────────────────────────────────────────
   P0          예약 권한         lockerId와 6자리 비밀번호만으로 후속 업로드 완료를 식별하면 약합니다. RESERVED 전환 때 고엔트로피
                                 reservation token을 발급하고, presign·complete·취소에 모두 요구하세요.
  ──────────  ────────────────  ─────────────────────────────────────────────────────────────────────────────────────────────────────────
   P0          다운로드 1회성    CloudFront는 Range 요청으로 파일을 여러 요청으로 나눠 받을 수 있습니다. 현재 GETDEL을 첫 Viewer Request
                                 에서 실행하면 재개 다운로드가 실패하고, 60~120초 후 삭제는 느린 100MB 전송을 끊을 수 있습니다.
                                 CloudFront Range GET 동작 (https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/
                                 RangeGETs.html)
  ──────────  ────────────────  ─────────────────────────────────────────────────────────────────────────────────────────────────────────
   P1          S3 직접 업로드    S3 CORS 정책이 문서에 빠져 있습니다. 운영·개발 Origin, POST, 필요한 x-amz-* 헤더를 명시해야 하며, 없으
                                 면 브라우저 preflight가 403이 됩니다. S3 CORS 동작 (https://docs.aws.amazon.com/AmazonS3/latest/
                                 developerguide/RESTOPTIONSobject.html)
  ──────────  ────────────────  ─────────────────────────────────────────────────────────────────────────────────────────────────────────
   P1          파일 안전성       Content-Type은 신뢰하지 말고, 다운로드는 Content-Disposition: attachment, X-Content-Type-Options:
                                 nosniff로 고정하세요. 최소한 실행 파일·HTML/SVG의 인라인 제공은 막아야 합니다.
  ──────────  ────────────────  ─────────────────────────────────────────────────────────────────────────────────────────────────────────
   P1          상태 복구         Redis를 실시간 Source of Truth로 써도 되지만, 장애·eviction 시 S3 고아 객체가 남습니다. noeviction 확
                                 인, 원자적 만료 claim, 재시도 큐, 주기적 S3/Redis reconciliation을 명시하세요.

  잘 잡힌 부분도 있습니다. 브라우저→S3 Presigned POST로 파일 데이터가 Spring을 경유하지 않게 한 점, POST 정책의 content-length-range와
  HeadObject 이중 검증, private bucket/OAC, 예약 TTL·Lifecycle 안전망은 적절합니다. S3 POST 정책은 실제로 크기 조건을 강제할 수 있습니다.
  AWS S3 POST Policy (https://docs.aws.amazon.com/AmazonS3/latest/developerguide/sigv4-HTTPPOSTConstructPolicy.html)

  현재 리소스 기준으로는:

  - FE는 ECS Fargate 1개 태스크, BE도 1개 태스크, 공유 Valkey는 cache.t4g.micro입니다. 20 × 100MB = 최대 약 2GB의 동시 논리 점유는 작지
    만, BE/Valkey가 공유 리소스이므로 실시간 WebSocket·초당 스케줄러보다 짧은 REST polling으로 먼저 시작하는 편이 안전합니다. 현재 인프라
    스냅샷 (lib/admin/cloud-topology.json:2)

  - 기존 collab.쉬었음.com은 Hocuspocus/Yjs 협업용입니다. Temp Storage 이벤트를 “현재 WebSocket”에 얹을 수 있다는 보장은 없으므로, 별도
    프로토콜 작업 전까지는 polling이 더 현실적입니다.

  - 프런트의 /api/* same-origin rewrite 구조는 Temp Storage API와 잘 맞습니다. 다만 S3 직접 업로드만은 별도 CORS가 필수입니다.
    next.config.ts:13

  - 문서의 S3 버킷·다운로드용 CloudFront behavior·OAC·Lambda@Edge·전용 도메인은 현재 저장소의 IaC/배포 파이프라인에 선언돼 있지 않습니다.
    기존 CloudFront는 shared ALB origin으로만 기록되어 있습니다. 따라서 인프라 변경을 재현 가능하게 IaC로 추가해야 합니다. 배포 워크플로
    (.github/workflows/deploy.yml:1)

  Lambda@Edge 경로는 특히 구현 비용이 큽니다. Lambda@Edge는 us-east-1의 버전 함수여야 하고, VPC 접근·환경변수·arm64를 지원하지 않습니다.
  따라서 Spring 내부 API 인증과 배포/비밀 관리 방식을 문서에 구체화해야 합니다. Lambda@Edge 제약
  (https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/lambda-at-edge-function-restrictions.html)

  권장 MVP는 다음입니다.

  1. 보관함 총 100MB, 여러 파일, reservation token, S3 Presigned POST, CORS, complete 검증·10분 삭제.
  2. 5초 polling과 CloudWatch 알람·rate limit을 함께 배포.
  3. 다운로드는 우선 “1회 다운로드 시도” 정책인지, 네트워크 재개까지 보장하는 엄격한 1회 전송인지 제품 결정을 확정.
  4. 엄격한 1회 전송이 정말 필요할 때만 CloudFront/Lambda@Edge를 추가.

  AWS CLI가 이 환경에 없어 실제 AWS 계정의 버킷·배포 상태는 조회하지 못했습니다. 위 리소스 평가는 저장소의 2026-08-26 인프라 스냅샷과 배
  포 설정을 기준으로 했습니다.