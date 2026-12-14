# P04 Application Foundation · 2026-12-14 KST

## 기준과 실행

P00–03 기술 완료, P03 디자인 검토 대기. 로컬·원격 codex/p03-prototype bc0e5f6, main 3aa697d와 깨끗한 상태를 확인했다. P03 기준선 28/28 통과. 샌드박스의 4173 listen EPERM은 권한 있는 로컬 실행으로 재검증했다. 기존 Vite 프로세스를 보존하고 별도 테스트 포트의 실행 잠금만 분리했다. [실행](../../README.md) · [P05 인계](../project/P05_HANDOFF_KO.md)

| 단계  | 구현 및 검증 근거                                                                                                                                         |
| ----- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 01–04 | Graphify App → phaseLabel, Prototype → Workspace·authenticate 확인. P03 동기 스냅샷·합성 역할은 개발 전용. config와 Vite 빌드에서 운영·테스트 경계를 검사 |
| 05–07 | model.ts의 Zod 스키마, Reader, previewReader. 표시어·검색 키 분리, 중복 ID·추가 필드·타입·시간·용량 거부                                                  |
| 08–10 | Firebase 단일 초기화, loopback demo, [스키마](../architecture/MODEL.md), Timestamp 변환과 정밀 커서, 설정 rev 트랜잭션                                    |
| 11–16 | [세션 흐름](../architecture/P02.md), popup, 최초 pending 신청, 승인 후 설정 생성, 서비스 관리자와 영역 역할 분리, 철회 및 기본 거부 Rules                 |
| 17–20 | React 로컬 상태, 오류 경계, 번역·복구, IDB v1, AbortSignal, 서버 확인 15초 제한, 트랜잭션 최대 2회. 앱 자체 폴링 없음                                     |
| 21–24 | manifest·SVG·SW, ko/en 계정 설정, 테마와 잠금 셸. P03 합성 UI 유지. 단어 CRUD 비활성                                                                      |
| 25–27 | 테스트 도구 및 [요구 추적](../project/REQUIREMENTS_TRACEABILITY.md), 합성 요청·권한·전환·접속 복구와 Chromium 회귀                                        |
| 28–30 | 아래 재검토·품질 검사와 Git 동기화, P05 입력. 종료 상태는 PROJECT_STATE.json 기준                                                                         |

## 재검토와 수정

- A 아키텍처. graph와 소스를 대조했다. UI에서 경로를 제거하고 SDK를 어댑터에 한정했다. Firebase와 Mock은 진입점에서 분리한다. 개발 전용 분기가 빌드될 위험을 막기 위해 production 이외의 빌드를 거부한다.
- B 보안. 자기 승인·관리자·owner·회원 변조, Viewer 변경, 타인의 메모·태그·즐겨찾기, 다른 영역, 권한 철회, 잘못된 참조를 서버에서 거부했다. 본인 신청과 승인 조회가 승인 전 유일한 예외다. Rules 테스트의 관리자 시드는 합성 환경에 한정한다.
- C 무결성. 필드별 시간 검사, 경로별 ID와 필수 영역 검증, 두 동시 설정 수정 중 하나만 성공, 오래된 rev 거부를 확인했다. 기존 잘못된 데이터는 자동 변환하지 않는다. 출처가 있는 단어는 표제어 변경도 닫았다.
- D 비용. 첫 승인 세션의 기존 계정은 승인·설정·관리자 3개 직접 읽기, 신규 설정은 트랜잭션 조회와 쓰기 및 재조회가 추가된다. 승인 대기는 승인 문서와 신청 트랜잭션을 사용한다. 설정 저장·토큰 갱신·재접속은 재검증을 유발한다. 두 단건 구독은 종료 시 해제한다. 페이지당 100건, Rules 목록 200건 상한. 권한 의존 조회는 승인·영역·회원 최대 3개, refs 양 끝 포함 최대 5개 경로다. 다중 쓰기는 열지 않았다. 서버 과금 계측치는 아니다.
- E UX. 설정 저장 직후 관리자 문서의 최초 캐시 응답을 단절로 오인한 문제를 재현하고 각 구독의 서버 확인 여부를 별도로 추적했다. 캐시 응답으로 보호 화면을 열지 않는다. Chromium 320px에서 접근성·폭·뒤로가기·역할 변경을 확인했다.
- F 유지보수. TypeScript의 SDK Temporal 선언은 ESNext.Temporal 타입으로 해결했다. ESLint의 Node 전역 오류를 명시적 globalThis로 고쳤다. 번들 분리 중 순환 import를 확인해 전송 계층을 분리했다. 초기 JS gzip 약 70 KB, 인증 기반 추가 약 201 KB. Firebase 13.5.0 Apache-2.0, Zod 4.6.7 MIT는 기존 lock 버전을 사용한다. 런타임 전이 라이선스는 Apache-2.0·MIT·BSD-3-Clause·ISC·0BSD다.

## 경계와 잔여 위험

- Spark 월 0원 정책 유지. 운영 가입·배포·Actions·결제·실제 사전 호출 없음. [예산](../operations/FREE_TIER_POLICY.md)의 인증·읽기·쓰기·삭제·문서 및 인덱스·Hosting 저장과 전송을 배포 전에 다시 확인한다. 제한 시 자동 반복을 중지한다. 클라이언트만으로 전체 사용량을 보장할 수 없다.
- Chromium에서 외부 요청을 모두 막으면 Auth SDK가 팝업을 열기 전에 실패했다. 테스트는 로컬과 apis.google.com HTTPS 스크립트만 허용한다. Emulator의 외부 폰트·unpkg 요청은 차단했다. 실제 Google OAuth·운영 Firebase·실기기 iOS/iPadOS 설치·스토리지 축출·WebKit·Firefox는 NOT RUN이다. 설치된 브라우저는 Chromium뿐이다. JDK 21과 CLI 15의 향후 Java 25 요구 및 CLI 내부 url.parse 폐기 경고가 남는다.
- 공개 배포는 NOT APPLICABLE이다. 설정 부재 시 로그인 잠금, 운영 프로젝트 폴백 없음. 오프라인 읽기 제품, 데이터 생성·삭제·참조 계수, 사용자 관리 UI와 전체 디자인 승인은 미완료 후속 범위다. 테스트용 합성 문서는 운영 자료가 아니다. 기존 P03 Mock 화면의 영어 번역 범위는 유지한다.

## 최종 검사

2026-12-14 15:25 KST · npm run check PASS 42/42. Vitest 12, Chromium 기존·정적 셸 17, Node Emulator 11(상위 테스트 포함), Chromium Auth·IDB 2. skip 0. test:security와 test:foundation은 각각 새 demo-vocabulary를 사용했다. 최초 승인, 관리자 역할 변경, 계정 전환, 로그아웃 DB 삭제, 공유 기기 새로고침 잠금, 신뢰 탭 복원, 단절 복귀 및 철회를 포함한다.

- PASS · npm install --offline --ignore-scripts --no-audit, dev·preview, validate, ESLint, Prettier, TypeScript, 단위·렌더·저장소 계약·Rules·접근성·빌드, npm audit 취약점 0건.
- PASS · 요구 25개, 시나리오 60개 추적 구조와 로컬 링크, 스킬 15개, 원문 해시, 비밀 스캔 및 Git diff 공백 검사. 개인 경로 패턴의 유일한 오탐은 Rules의 소문자 users 컬렉션이었다. 생성물과 사용자 데이터 제외, 빌드에서 합성 계정·음성 호출·사전 API 문자열 미검출.
- PASS · Graphify 입력 108→125개, Foundation → connect → repository 호출 경로 확인. 심벌이 없는 설정·테스트 파일은 수동 관계와 원문으로 확인했다. 증분 갱신 후 무결성을 재검사했다.
- 작업 브랜치는 codex/p04-foundation이다. main에서 기존 P03까지 64개 파일 변경을 보존했다. 운영 배포와 main 변경은 없다.

## P04.30 동기화

BLOCKED · 첨부 요청 Part I §3은 일반 작업 브랜치 푸시를 승인했으나 자동 승인 검토가 AGENTS.md의 별도 지시 요건을 이유로 codex/p04-foundation 외부 푸시를 거부했다. 공개 저장소에 기록이 게시되므로 명시적 브랜치 지시를 받은 뒤 재개한다. 원격 커밋 검증은 NOT RUN이다. 로컬 구현·검증은 PASS, 단계 전체는 PARTIAL 29/30이다.

로컬 구현 커밋 c1eb060 · 47개 파일. 검증 후 상태 기록 커밋은 별도다.
