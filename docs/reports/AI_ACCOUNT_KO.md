# P10 후속 · AI 사전, 프로필, 소유 단어장

2026-12-22 · Firebase와 Worker 운영 배포 완료 · 승인 계정 Gemini 실호출 확인. 기준 78ecec2, codex/ai-account. 기존 P10 28개 완료 기록을 유지한다.

## 변경과 판단

- D01–02 · src/dictionary.ts의 외부 HTML 파싱·결과 병합을 엄격한 스키마와 세션 캐시로 교체했다. src/LookupPanel.tsx, Editor.tsx, Workspace.tsx에서 뜻과 예문을 골라 수정한다. 출처 선택과 구 API 실호출 PoC 두 개를 제거했다. 기존 출처 링크와 데이터는 유지한다. worker/index.ts, prompt.ts, wrangler.json이 모델 전환·권한·한도와 배포를 담당한다. [프롬프트와 배포 절차](../architecture/DICTIONARY.md).
- R04 · src/Foundation.tsx는 기존 해시 탐색과 /account 직접 접근을 지원한다. Account.tsx는 Auth의 본인 정보만 사용한다. 별도 Firestore 닉네임과 이미지 저장소를 만들지 않았다. 기존 앱의 로그인 진입은 Google이다. 이메일 제공자 표시는 지원하며 새로운 이메일 로그인 기능을 추가하지 않았다.
- W05 · src/firebase.ts에서 승인 후 src/library.ts의 서버 확인과 초기화가 끝나야 목록을 연다. src/repository.ts는 동시 설정 생성 시 기존 값을 보존한다. firestore.rules는 anchors와 소유 단어장을 원자적으로 검사한다. [모델](../architecture/MODEL.md). 기존 단어·학습 데이터 마이그레이션과 운영 쓰기는 없다.

## 검증과 한계

원래 작업 폴더의 TypeScript 실행 지연 및 8080 포트 점유로 잠금 파일 기준 npm ci --offline 복사본을 사용했다. demo-vocabulary의 Firestore 18080, Auth 19099, Hosting 15002로만 바꿨다. 초기 ESLint 전역 참조와 직접 입력 버튼 탐색 실패를 수정했다. npm run check와 node poc/release-probe.mjs가 회귀 기준이다. Wrangler 4 deploy --dry-run에서 Quota 바인딩과 Worker gzip 122.39 KiB를 확인했다.

- AI01–03은 일곱 입력의 합성 구조, 순차 대체, 오류, 캐시, 승인 거부와 제한을 확인한다. 어휘 정확도, 실제 ID 토큰·서명 거부, 실제 무료 잔량, 운영 Durable Object와 인터넷 시간 초과는 미검증이다.
- R04는 Google Emulator의 320px 계정 수정·재진입, 잘못된 입력 차단 및 이메일 사용자 합성 렌더링을 포함한다. 실제 Google 이미지 실패, 이메일 실로그인, 다른 기기 전파, 독립 계정 화면의 전체 테마·해상도 조합은 미검증이다.
- W05는 빈 계정, 동시 초기화, 재시도, 공동 단어장 제외, 직접 삭제 잠금 거부, 두 단어장 동시 삭제를 확인한다. 실기기 네트워크 절단 중 초기화는 미검증이다. 승인 전과 오프라인에는 초기화를 하지 않는다.

초기 로컬 검증 당시 Wrangler는 미인증이었다. 이후 사용자 요청으로 Worker와 Firebase 운영 배포 및 실제 AI 호출 검증을 승인받았다.

최종 2026-12-22 23:20 KST · 격리 복사본 npm run check PASS. 단위·통합 28, Playwright 18, Rules·계약 18, 로그인 3, 총 67건 통과. 타입·린트·포맷·Vite 빌드 통과. npm audit 0건. 클라이언트 번들에서 이전 API 주소, 모델 직접 호출 주소와 Secret 이름이 없음을 확인했다. 운영 빌드는 아래 후속 검증에서 수행했다.

## 2026-12-23 KST 운영 배포

- 3098299의 git archive와 npm ci --offline으로 분리한 출시 후보. scripts/release-build.mjs로 sinvocab 웹 앱 구성 확인 후 9개 파일 935439 bytes, SHA256 e4d91422ce87420dc761b7cf48433a42beece870cbb844d03c6b6f843a773e39. poc/release-probe.mjs, scripts/verify-release.mjs 통과. 기존 67건 회귀는 이전 실행 결과다.
- Firestore Rules a454b70e-4ec0-4555-bd5a-250ed4bfafe4 → da6be3fc-7619-4856-83b2-608e12f4754f. 운영 원문 일치, 익명 anchors 합성 경로 GET 403. Hosting 99474b1ff941860c → 8780301dfffec6ac. https://sinvocab.web.app 파일 9/9와 루트·/account 200 및 바이트 일치. 색인과 사용자 데이터 변경 없음. 복구 시 이전 Hosting 버전과 Rules를 함께 검토한다. 이전 Rules는 마지막 단어장 보호가 없다.
- Cloud Billing API 기본 조회에서 배포 전후 결제 연결·활성화 모두 false. 2026-12-23 01:17 KST 무렵 Monitoring 직전 24시간 Firestore 읽기 33, 쓰기 5, 삭제 시계열 미제공. 일일 청구 기준 및 월간 전송량과 다르다.
- Cloudflare OAuth 완료 후 대상 ssmbest123과 기존 Secret 두 개를 확인했다. Workers 관련 유료 구독 항목은 조회되지 않았다. 기존 기본 예제 973cfa8a-91f5-4490-a81c-23cfceb82c44에서 20e649fd-0d90-4888-8085-f227e45f4353으로 --keep-vars 배포했다. SQLite Quota 바인딩 및 Secret 두 개 보존 확인. Wrangler에서 미리보기 URL 기본 활성화 안내가 있었다. 최초 Durable Object 마이그레이션으로 이전 버전 복귀 전 호환성 확인이 필요하다.
- https://vocabulary-ai.ssmbest123.workers.dev/lookup 운영 POST 익명 401, 다른 출처 403, 허용 출처 OPTIONS 204 확인. 후속 실호출 결과는 아래에 기록했다. GitHub push 없음.

## 2026-12-23 KST 실호출과 수정

운영 승인 계정으로 검색만 수행했다. 별도 저장·수정은 없었다. went 첫 조회 실패 후 재시도에서 go, /ɡoʊ/, 동사 두 의미와 예문 네 개를 확인했다. prevent 조회에서 503이 재현됐다. 공급자용 스키마 변환이 정규식 키워드 pattern을 제외할 때 properties 내부 문법 필드까지 누락시키고 required에 남기는 문제를 확인했다. 96b4a8f에서 속성 이름을 보존했다. 모든 실패가 이 문제 때문인지는 확인되지 않았다.

- 사용자 승인 범위에서 임시 진단 적용. 검색어·사용자 정보·인증값·응답 원문을 진단 코드로 출력하지 않았다. 수정 후 prevent의 목적어 + from + 동명사, record의 명사 /ˈrɛkərd/와 동사 /rɪˈkɔrd/, look forward to의 명사·동명사 패턴 모두 성공했다. 일부 뜻 병합과 어색한 번역은 사용자 검토가 필요하다.
- look forward to 요청은 승인·한도·Gemini 각각 200, 697토큰, Worker 6301ms. 이 요청에서 Groq 전환 없음. 전체 테스트의 합산 토큰은 알 수 없다. 캐시 확인 외 실제 검색 시도 8회로 당일 사용자 제한 8회에 도달할 수 있다. 별도 초기화하지 않았다. 이 단계에서는 Groq 성공을 모의 검증했다. 다음 AI05 운영 점검에서 실제 대체 경로와 잔여량을 확인했다.
- 임시 진단 제거 후 Worker e3f39968-cf74-43d8-bc3b-98e75effa2f7 배포. 익명 401, 외부 출처 403, 허용 출처 OPTIONS 204, 두 Secret 유지 확인. 최종 교체 후 유료 전환이나 추가 생성 요청 없음. Firebase 재배포 불필요.
- 격리 demo 복사본 npm run check 68/68 통과. Vitest 29, 화면 18, Rules·계약 18, 로그인 3. 타입·린트·빌드 통과, audit 0건. Firebase CLI의 향후 Java 25 요구 예고와 의존성 url.parse 폐기 예정 경고가 남았다.

## AI05 · 2026-12-23 01:45 KST 관리자 잔여량 검증 완료

- ea1d414. Worker 9b587351-7110-4f4f-91c7-e3276219c293, Hosting 63c588c50042ad59. 이전 버전은 Worker e3f39968-cf74-43d8-bc3b-98e75effa2f7, Hosting 8780301dfffec6ac. 기존 카운터를 유지하고 선택 필드만 추가했다. Rules와 계정 권한은 변경하지 않았다.
- 격리 demo npm run check 69/69 통과. Vitest 30, 화면 18, Rules·계약 18, 로그인 3. audit 0건. 비관리자 403, 권한 철회 시 320px 화면에서 패널 제거, 모델 선택 거부, 서비스 한도, 중복 점검 차단을 검증했다. 운영 /usage 익명 POST 401, Firestore 익명 403, 결제 연결과 활성화 모두 false. 출시 빌드 942097 bytes, SHA256 3b6521a997ecebcd3cb175195d5d7aed69438a4e0f4749197dec71a080993ccf. 운영 파일 9/9 및 루트·계정 일치.
- 01:43:52 승인된 관리자 프로필에서 Gemini 503 모의 후 동일한 대체 로직으로 openai/gpt-oss-120b 실호출 200. prevent의 한국어 뜻과 공통 구조 검증 성공, 총 1384토큰. Groq 조직 응답 헤더에서 일일 요청 94/100, 분당 토큰 5212/8000 남음. 실제 장애를 유발하지 않았다. Groq 청구 플랜 자체는 별도 조회하지 않았다.
- 01:45:08 Google AI Studio의 SinVocab Free tier, Gemini 3.5 Flash Lite, 1일 차트에서 미국 태평양 시간 12월 22일 RPD 8/500 사용을 확인해 기준값으로 저장했다. 최대 15분의 집계 지연 가능. 프로필 새로고침 후 492/500 추정 잔여와 Groq 헤더 값 유지. 서비스 전체 16/25, 개인 검색 0/8 남음. UTC 자정 초기화. 앱 제한을 공급자 잔여량과 혼동하지 않는다.
- [운영 절차](../architecture/DICTIONARY.md). Gemini는 태평양 시간 자정 이후 기준값을 다시 입력한다. Groq는 최근 응답 시점의 값이다. 별도 비용·신규 인증 범위·자동 생성 호출 없음.

## AI06 · 2026-12-23 KST 공급자별 95% 공용 한도

7461b48. Worker 413b1400-5a58-4138-b021-fa6388ed5ea3, Hosting c0feed7057f2e6f7. 이전 버전은 AI05 기록 참조. 두 버전의 응답 구조가 달라 함께 복구해야 하며 이전 개인 카운터는 다음 쓰기에서 폐기된다. [정책과 초기화 기준](../architecture/DICTIONARY.md).

개인 8회와 서비스 25회는 폐기됐다. 운영 관리자 화면에서 Gemini 추정 492 중 467회와 Groq 마지막 관측 94 중 89회를 확인했다. 추가 생성 호출은 하지 않았다. 모든 승인 사용자가 공유하므로 한 명이 소진할 수 있다. 기존 캐시 탭은 조회 오류가 발생할 수 있다. 앱 탭을 모두 닫고 새로 열어 최신 버전을 사용한다.

격리 demo npm run check 70/70 통과. Vitest 31, 화면 18, Rules·계약 18, 로그인 3. audit 0건. 기존 제한 소진 계정, 공급자별 예약과 95% 경계, 만료 및 대체 흐름 검증. 운영 빌드 SHA256 e9f5828f1836d9feead5ced348d3ea68c9c4112b88c9eaa7509cdb9081a87225, HTTPS 9/9와 홈·계정 일치. 익명 usage 401, anchors 403. Firebase 결제 비활성, Rules 변경 없음.

## AI07 · 2026-12-23 KST 메인 잔여율

a99d707 · Worker f8c4a095-46fd-4469-98da-a2cd40079e42, Hosting 75f22c821af465cd. 이전 버전은 AI06 참조. 출시 SHA256 9f525c03dbcbacdcee9c12c86c6a561c9e8195b10f970d76f1098bcec793f20e. 운영 HTTPS 9/9와 홈·계정 일치, Firebase 결제 비활성, 익명 /remaining 401. 운영 승인 계정으로 홈 상단 우측 AI 잔여 97.5% 확인. 709px 화면에서 위 87px, 오른쪽 47px, 가로 넘침 없음. 추가 AI 생성 호출 없음. 기존 PWA 캐시가 남으면 앱 탭을 모두 닫고 재접속한다.

격리 demo npm run check 70/70 통과. Vitest 31, 화면 18, Rules·계약 18, 로그인 3, audit 0건. 일반 사용자에게는 합산값만 제공하고 상세 조회는 관리자 권한을 유지한다. [계산 및 갱신 방식](../architecture/DICTIONARY.md).
