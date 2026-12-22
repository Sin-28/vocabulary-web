# AI 사전 · D01 D02

2026-12-22 추가 요청이 P02와 P06의 공급원 결정을 대체한다. 검색 화면과 새 단어 편집기에서 버튼 또는 Enter로만 요청한다. 기존 사전 3곳은 호출하지 않는다. 이전 Wiktionary 저장분의 판 번호와 기여자·라이선스 링크는 유지한다.

## 요청과 권한

승인된 온라인 세션에서 POST https://vocabulary-ai.ssmbest123.workers.dev/lookup 으로 Firebase ID 토큰과 JSON `{"term":"went"}`를 보낸다. 허용 Origin은 sinvocab.web.app과 sinvocab.firebaseapp.com의 HTTPS다. Worker는 본문 512바이트, 영어 80자·8단어, 단일 키를 허용한다. 명령형 패턴을 거르고 JSON 데이터와 시스템 지시를 분리한다. 필터만으로 모든 자연어 공격을 판별할 수는 없다.

토큰 sub·iss·aud·exp 사전 검사 후 동일한 Bearer로 고정 sinvocab 프로젝트의 Firestore REST approvals/{uid}를 조회한다. 서명 검증은 [Firestore 인증과 Rules](https://firebase.google.com/docs/firestore/use-rest-api#authentication_and_authorization)에 위임한다. 파싱한 값만으로 접근을 허용하지 않는다. 조회 실패 또는 approved 외 상태는 차단한다. 공급자에는 검색어만 전달하고 인증 헤더나 사용자 기록은 전달하지 않는다. 요청 본문과 오류 원문을 로깅하지 않는다.

## 생성과 검토

[Gemini 3.5 Flash-Lite](https://aistudio.google.com/docs/models/gemini-3.5-flash-lite)의 gemini-3.5-flash-lite를 [generateContent](https://aistudio.google.com/api-reference/generate-content)로 먼저 호출한다. 한도·통신·제공자 오류, JSON 또는 스키마 오류에서만 [Groq Chat Completions](https://console.groq.com/docs/api-reference)의 openai/gpt-oss-120b를 한 번 호출한다. 정상 result null은 검색 결과 없음이다. 두 모델 실패는 503과 직접 입력으로 처리한다.

worker/prompt.ts의 공통 17개 지시와 src/dictionary.ts의 Zod 구조를 공유한다. 제공자에는 호환되는 JSON Schema 부분집합을 전송한다. Worker와 브라우저에서 길이·한글·영어·추가 키를 다시 검사한다. result에는 lemma, ipa, entries가 있다. 품사마다 별도 ipa와 senses를 둔다. 뜻마다 meaning, usage, 영어 sentence와 한국어 translation 두 쌍, pattern과 meaning 목록을 둔다. 결합이 없으면 빈 배열이다. meta는 model, generatedAt, version만 갖는다.

선택한 표제어·품사·뜻·영어 예문 한 개만 기존 W01 편집기로 옮긴다. IPA·번역·뉘앙스·결합은 검색 화면 참고용이다. 자동 저장과 기존 단어 덮어쓰기는 없다. 승인 세션 메모리에 en-ko, 버전, 검색어별 검증 결과를 24건까지 둔다. 같은 세션의 진행 중 요청을 공유하고 명시적 재생성은 캐시를 건너뛴다. 기기·탭 간 캐시는 공유하지 않는다.

## 무료 운영과 배포

[Gemini 무료 티어](https://aistudio.google.com/docs/models/gemini-3.5-flash-lite#pricing), [Groq 무료 한도](https://console.groq.com/docs/rate-limits)와 [구조화 출력](https://console.groq.com/docs/structured-outputs), [Workers Free SQLite Durable Objects](https://developers.cloudflare.com/durable-objects/platform/pricing/)를 기준으로 한다. UTC 하루 사용자 8회, 전체 25회로 단일 Quota 객체에서 직렬 집계한다. 실패도 차감한다. 한 요청당 두 공급자 각각 최대 1회, 출력 4096 토큰, 각각 12초, 공통 30초 신호를 적용한다. 무료 한도는 계정별로 다르며 승인 문서 조회는 AI 제한보다 먼저 발생한다. 결제 비활성 및 무료 플랜 확인 전에는 운영 전환하지 않는다.

저장소 루트에서 기존 vocabulary-ai 소유 계정으로 실행한다. 기존 Secret GEMINI_API_KEY와 GROQ_API_KEY의 이름만 확인하고 재등록하지 않는다. 기존 Durable Object 마이그레이션 이력이 있다면 기존 태그와 충돌 여부를 먼저 확인한다.

```sh
npx wrangler@4 login
npx wrangler@4 whoami
npx wrangler@4 deploy --dry-run --config worker/wrangler.json
npx wrangler@4 deploy --config worker/wrangler.json --keep-vars
```

Firebase Rules와 Hosting 반영은 별도 승인 후 진행한다. 새 앱보다 먼저 Rules를 적용한다. 운영 반영 후 승인 계정으로 went 한 건만 검색해 go와 품사·예문, Worker 응답 meta를 확인한다. 토큰을 콘솔이나 파일로 복사하지 않는다. 일반 CI와 demo는 외부 모델을 호출하지 않는다.

## 관리자 잔여량 · AI05

계정 프로필에서만 POST /usage를 호출한다. 기존 Firebase 승인 확인 후 본인 admins/{uid}.enabled가 true인지 Worker가 매번 재검증한다. 상태 조회(view)와 기준값 저장(baseline)은 생성 API를 호출하지 않는다. 관리자별 사용 기록과 검색어는 응답에 넣지 않는다. 관리자끼리 같은 공급자 기준값을 공유한다.

- [Gemini 한도](https://aistudio.google.com/docs/rate-limits)는 프로젝트 단위다. 키만으로 남은 양을 읽을 수 없어 관리자가 [AI Studio](https://aistudio.google.com/rate-limit)의 해당 프로젝트·모델 RPD 한도와 사용량을 입력한다. 이후 이 Worker에서 허용한 일반 검색 시도를 차감한 추정치다. 타 앱 사용, 실패, 집계 지연으로 차이가 생길 수 있다. 미국 태평양 시간 자정 이후 만료한다.
- [Groq 응답 헤더](https://console.groq.com/docs/rate-limits)는 조직의 일일 남은 요청 수와 분당 남은 토큰이다. 호출 시각과 함께 저장해 마지막 관측치로 표시한다. 헤더 미제공 시 빈 값이며 실시간 잔액으로 간주하지 않는다. 각 공급자의 결제 상태는 별도로 확인한다.
- 관리자의 명시적 대체 점검(test)은 고정 입력 prevent로 주 모델 오류 503을 모의한 뒤 동일한 대체 경로에서 실제 Groq를 호출한다. UTC 하루 서비스 전체 1회, 기존 전체 한도 25회에 포함한다. 개인 검색 8회와 분리하며 실패도 차감한다. 사용자가 임의의 모델이나 입력을 전달할 수 없다. 일반 조회는 계속 Gemini 성공 시 종료한다.
