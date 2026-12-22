# P10 후속 · AI 사전, 프로필, 소유 단어장

2026-12-22 · 로컬 구현 · 운영 검증 대기. 기준 78ecec2, codex/ai-account. 기존 P10 28개 완료 기록을 유지한다.

## 변경과 판단

- D01–02 · src/dictionary.ts의 외부 HTML 파싱·결과 병합을 엄격한 스키마와 세션 캐시로 교체했다. src/LookupPanel.tsx, Editor.tsx, Workspace.tsx에서 뜻과 예문을 골라 수정한다. 출처 선택과 구 API 실호출 PoC 두 개를 제거했다. 기존 출처 링크와 데이터는 유지한다. worker/index.ts, prompt.ts, wrangler.json이 모델 전환·권한·한도와 배포를 담당한다. [프롬프트와 배포 절차](../architecture/DICTIONARY.md).
- R04 · src/Foundation.tsx는 기존 해시 탐색과 /account 직접 접근을 지원한다. Account.tsx는 Auth의 본인 정보만 사용한다. 별도 Firestore 닉네임과 이미지 저장소를 만들지 않았다. 기존 앱의 로그인 진입은 Google이다. 이메일 제공자 표시는 지원하며 새로운 이메일 로그인 기능을 추가하지 않았다.
- W05 · src/firebase.ts에서 승인 후 src/library.ts의 서버 확인과 초기화가 끝나야 목록을 연다. src/repository.ts는 동시 설정 생성 시 기존 값을 보존한다. firestore.rules는 anchors와 소유 단어장을 원자적으로 검사한다. [모델](../architecture/MODEL.md). 기존 단어·학습 데이터 마이그레이션과 운영 쓰기는 없다.

## 검증과 한계

원래 작업 폴더의 TypeScript 실행 지연 및 8080 포트 점유로 잠금 파일 기준 npm ci --offline 복사본을 사용했다. demo-vocabulary의 Firestore 18080, Auth 19099, Hosting 15002로만 바꿨다. 초기 ESLint 전역 참조와 직접 입력 버튼 탐색 실패를 수정했다. npm run check와 node poc/release-probe.mjs가 회귀 기준이다. Wrangler 4 deploy --dry-run에서 Quota 바인딩과 Worker gzip 122.39 KiB를 확인했다.

- AI01–03은 일곱 입력의 합성 구조, 순차 대체, 오류, 캐시, 승인 거부와 제한을 확인한다. 어휘 정확도, 실제 ID 토큰·서명 거부, 실제 무료 잔량, 운영 Durable Object와 인터넷 시간 초과는 미검증이다.
- R04는 Google Emulator의 320px 계정 수정·재진입, 잘못된 입력 차단 및 이메일 사용자 합성 렌더링을 포함한다. 실제 Google 이미지 실패, 이메일 실로그인, 다른 기기 전파, 독립 계정 화면의 전체 테마·해상도 조합은 미검증이다.
- W05는 빈 계정, 동시 초기화, 재시도, 공동 단어장 제외, 직접 삭제 잠금 거부, 두 단어장 동시 삭제를 확인한다. 실기기 네트워크 절단 중 초기화는 미검증이다. 승인 전과 오프라인에는 초기화를 하지 않는다.

Wrangler whoami 결과 미인증이다. Worker, Firebase, GitHub에 배포·푸시하지 않았다. 운영 적용 전 무료 계정과 기존 Worker 설정을 확인하고 Worker 인증 후 배포한다. Firebase Rules와 Hosting은 별도 승인 대상이다. 기존 운영 웹에는 아직 이번 변경이 없다.

최종 2026-12-22 23:20 KST · 격리 복사본 npm run check PASS. 단위·통합 28, Playwright 18, Rules·계약 18, 로그인 3, 총 67건 통과. 타입·린트·포맷·Vite 빌드 통과. npm audit 0건. 클라이언트 번들에서 이전 API 주소, 모델 직접 호출 주소와 Secret 이름이 없음을 확인했다. 운영 Firebase 설정을 주입한 출시 빌드는 수행하지 않았다.
