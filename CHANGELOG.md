# CHANGELOG

2026-12-23 · AI07 승인 사용자 메인 화면 상단 우측에 두 AI 모델의 합산 잔여율 표시.

2026-12-23 · AI06 개인·전체 고정 검색 한도를 공급자별 공용 95% 한도로 변경하고 운영 반영했다.

2026-12-23 · AI05 관리자 잔여량과 서비스 공용 대체 점검 운영 반영. 실제 Groq 200 및 Gemini 프로젝트 한도 확인.

2026-12-23 · Worker 문법 패턴 필드 복구, 운영 Gemini 200 및 697토큰 확인. 임시 진단 제거.

2026-12-23 · sinvocab Rules와 Hosting 8780301dfffec6ac 배포 완료. Worker 20e649fd 배포 및 인증 경계 검증 완료.

2026-12-22 · [P10 후속](docs/reports/AI_ACCOUNT_KO.md) AI 검색, 프로필, 활성 소유 단어장 보장. 로컬 검사 완료, 배포 대기.

## 0.1.0 · 2026-12-13

P00 개발 환경, 로컬 기본 거부 규칙, 스킬과 거버넌스, 테스트 및 수동 CI 기반 도입. 운영 배포 없음.

P00.01–12 완료. P01은 별도 요청 대기. 검증 범위는 [보고서](docs/reports/P00_VALIDATION_REPORT.md)에 기록했다.

## P00 후속 점검 · 2026-12-13

최초 GitHub Private 원격 연결을 위한 Git 이력·라이선스·개인정보와 수동 Actions 과금 조건을 검토했다. P01은 미시작이다.

Sin-28/vocabulary-web Private 저장소에 기존 이력을 보존하여 최초 Push하고 main의 원격 추적을 설정했다.

## SinVocab P01 · 2026-12-14

영어·한국어 평면 단어장, Google 승인, 다중 의미와 참조, 전체 검색, 사전 등록 목표, 읽기 전용 오프라인을 명세했다. 최신 범위에 맞춰 내보내기·사용자 복원은 제외하고 학습은 P11–14로 이관했다. 전용 스킬 13개와 추적표를 갱신했다. 앱 버전과 P00 기반 코드는 유지한다.

## P01 후속 정정 · 2026-12-14

사용자 승인으로 공개된 GitHub 저장소의 현행 표기를 Public으로 정정했다. D01은 추가 시에만 외부 API 3종으로 자동 입력한다. 자체 사전 DB와 독립 사전 검색은 제외한다. P02 검증 과제와 TC-054~056을 추가했다.

## P02 · 2026-12-14

시스템·데이터·권한·사전·오프라인 설계와 격리 PoC를 추가했다. 승인된 독립 복사와 신뢰 기기 7일, API 음성 전용, P10 출시 로드맵을 반영했다. 운영 배포와 제품 구현은 없다.

P02.22 완료. 사용자 승인 후 GitHub main에 반영하고 원격 커밋을 확인했다. P03은 별도 승인 대기다.

## 2026-12-14 · 개발 도구 R05

Graphify 로컬 탐색, 검토 입력 목록, 세션별 최신성 검사 및 복구 절차 추가. 제품 단계 변경 없음.

## P03 · 2026-12-14

개발 모드 전용 React 단어장, 공통 토큰, 검색·편집·권한·오프라인 모의 화면과 Chromium 회귀를 추가했다. D02는 ADR-008에 따라 IPA만 유지한다. 운영 인증, 데이터 연동 및 배포는 하지 않았다.

## 2026-12-14 · P04

- 개발 Preview와 Firebase 실행 분리, 합성 Google 로그인·승인·세션·설정 및 역할 경계 연결
- 문서 검증, 서버 시각과 버전 충돌, 제한 쿼리, 기본 거부 Rules, UID별 IDB와 정적 PWA 셸 추가
- [Emulator 계약과 Chromium 회귀](docs/reports/P04_VALIDATION_REPORT_KO.md) 추가. 운영 배포 없음

- P04.30 완료 · 소유자 승인 후 작업 브랜치 푸시 및 원격 커밋 일치 확인.

## 2026-12-14 · P05

ADR-009로 독립 소속과 네 필드로 전환. 승인 후 목록, 다중 뜻, 이동·복사·삭제 복구, 서버 수량 검증과 demo 회귀 추가. 이전 P03 화면은 Git 이력에 보존한다.

P05 COMPLETE 35/35 · 9c70b63 · npm run check 43/43 PASS. DESIGN_REVIEW_PENDING.

## 2026-12-14 · R05 디자인 도구

[프로젝트 스킬 31개와 참고 자료 추가](docs/reports/DESIGN_SKILLS_KO.md). 중첩 경로까지 해시 검증. 제품 변경 없음.

## 2026-12-14 · R03 W01

[단어장 화면 개편](docs/reports/UI_REFRESH_KO.md). 공통 테마, 단어장 전환, 빈 상태, 단어 편집과 로그인 화면을 개선했다. PWA 아이콘·캐시 버전 갱신. 데이터 모델과 운영 의존성 유지.

## P06 · 2026-12-14

세 공급원 조회와 후보 검토, 저장 단어 부분 검색·정렬 및 소속 이동, 출처 보존과 검증을 추가했다. 통합 실행 목표는 P10이다.

## P07 · 2026-12-14

[검증 결과와 변경 이력](docs/reports/P07_VALIDATION_REPORT_KO.md) · 49/49 PASS.

## P08 · 2026-12-14

[검증 결과와 변경 이력](docs/reports/P08_VALIDATION_REPORT_KO.md) · 51/51 PASS.

## P09 · 2026-12-14

[검증 결과와 변경 이력](docs/reports/P09_VALIDATION_REPORT_KO.md) · 52/52 PASS.

P10.01–02 · 후보와 대상 확인. 운영 변경 없음.

## 2026-12-15 · P10

운영 Rules·색인·Hosting 배포, 잘못된 온라인 신호 대응과 재검사, GitHub main 병합. 소유자 대조 후 최초 관리자 지정. Safari 장기 폴링 적용 및 운영 CRUD·사전·재연결 확인. P10 정식 출시.

## 2026-12-15 · 로그인 연결 복구

로그인 후 Firestore 응답 시간 초과가 나면 ‘다시 연결’에서 SDK 네트워크를 재시작한 뒤 승인·설정 구독을 다시 확인한다. [재현·검증과 한계](docs/reports/LOGIN_RECONNECT_FOLLOWUP_KO.md). 운영 배포는 별도 승인 대기.

## 2026-12-18 · 계정 이전 인계

새 ChatGPT/Codex 계정에서 이어갈 Context Summary를 추가했다. 계정별 대화·코드·GitHub·Firebase 이전 절차와 현재 미커밋 작업 및 검증 대기를 기록했다. 외부 push, 소유권 이전, Firebase 권한 변경은 수행하지 않았다.

[문서 검증 보고](docs/reports/ACCOUNT_MIGRATION_CONTEXT_REPORT_KO.md). Graphify와 정적 문서 검증 통과. 전체 `npm run check`는 `eslint .`의 장시간 무출력 대기로 중단했으며 나머지 회귀 검사는 미실행.

## 2026-12-18 · P10 계정 인계 체크포인트

P10 기준 `ca782d1`을 바탕으로 현재 변경을 로컬 `codex/p10-account-handoff` (`816518c`)에 보존했다. 전체 브랜치 push는 자동 승인 검토에서 공개 범위 미특정으로 거부되어 원격 변경은 없다. 기본 `main` 병합과 운영 배포는 하지 않는다. 전체 `npm run check`는 ESLint 무출력 5분 후 중단(exit 130); [검증 현황](docs/reports/ACCOUNT_MIGRATION_CONTEXT_REPORT_KO.md).

## 2026-12-22 · 브랜치 통합

사용자 지시에 따라 로컬 `main`에 인계 브랜치와 이미 포함된 과거 브랜치 이력을 통합했다. merge `69dbb45`, 기록 `f52dbf5`; `origin/main` push는 자동 검토에서 공개 payload 불특정 사유로 거부됐고 원격은 `ca782d1` 그대로다. 병합 후 `npm run check`도 ESLint 무출력 5분 뒤 종료 코드 130으로 중단했다. 로그인 복구 후속의 format, unit, build, E2E, Rules/Auth Emulator 및 audit은 미실행.

## 2026-12-22 · GitHub main 동기화

사용자 승인 후 통합 `main`을 push했다. `origin/main` 확인 커밋 `e20fb562a650425f5813a7230f7db440576a54a9`; 배포 없음. 전체 `npm run check`의 ESLint 정지는 미해결 상태다.
