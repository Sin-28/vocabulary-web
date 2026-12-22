# SinVocab

영어 단어와 한국어 뜻을 관리하는 반응형 웹·PWA 프로젝트. [제품 명세](docs/requirements/PRODUCT_SPEC_KO.md) · [시나리오 및 인수 기준](docs/project/REQUIREMENTS_TRACEABILITY.md) · [P01 검증](docs/reports/P01_VALIDATION_REPORT_KO.md)

P01 제품 명세 완료 · 개발 기반 v0.1.0. 소스는 Public이며 단어 데이터 접근은 승인된 사용자로 제한한다. 개발 서버는 P03 프로토타입, 운영 설정 없는 빌드는 로그인 잠금과 P00 실행 진단을 표시한다. [시작 안내](START_HERE_KO.md) · [로컬 환경](docs/environment/LOCAL_DEVELOPMENT.md) · [로드맵](ROADMAP.md).

Node 24.14.0, npm 11.9.0, Java 21에서 npm ci → npx --no-install playwright install chromium --only-shell → npm run check. npm run dev로 실행한다.

| npm run 뒤 명령                          | 동작                                                    |
| ---------------------------------------- | ------------------------------------------------------- |
| dev / build / preview                    | 개발 / 타입 검사와 dist 빌드 / 빌드 미리보기            |
| lint / typecheck / format / format:check | ESLint / strict TS / 포맷 쓰기 / 확인                   |
| test / test:unit / test:integration      | Vitest 전체 / 단위 / React 렌더                         |
| validate / check:local                   | 상태·스킬·시크릿 검사 / 위 검사와 정적 검사·Vitest·빌드 |
| test:e2e / test:security                 | 빌드 후 Chromium+axe / demo Rules와 Auth·Hosting        |
| emulators / audit / check                | 로컬 서비스 / 전체 npm 감사 / 통합 검증                 |

배포 명령 없음. 루트 Web_Structure.txt도 체크아웃에 필요하다. [검증 기록](docs/reports/P00_VALIDATION_REPORT.md) 참조.

[P02 설계](docs/architecture/P02.md) · [격리 검증 명령과 결과](docs/reports/P02_VALIDATION_REPORT_KO.md) · [P03 입력](docs/project/P03_HANDOFF_KO.md). P02 당시 제품 화면을 유지했다.

개발용 [Graphify 운영 및 검증](docs/reports/GRAPHIFY.md) · 루트에서 `scripts/knowledge.sh`로 로컬 그래프 생성.

## P05 합성 미리보기

`npm run dev` → http://127.0.0.1:5173/ → Demo 전체 단어. 실제 사용자 정보 입력 금지. 새로고침하면 초기화된다. [검토 가이드](docs/design/P03.md) · [검증](docs/reports/P03_VALIDATION_REPORT_KO.md)

## P05 Firebase 단어장

`npm run build` 후 터미널 하나에서 `npm run emulators`, 다른 터미널에서 `npm run dev:firebase`를 실행하고 [로컬 앱](http://127.0.0.1:5176/)을 연다. Google 팝업에서 가상 계정만 생성한다. 신규 사용자는 대기 상태다. 승인·철회까지 자동 재현하려면 두 명령을 종료한 뒤 `npm run test:foundation`을 실행한다. Auth SDK의 팝업 스크립트 로딩은 인터넷 연결이 필요하다. 전체 검사는 `npm run check`다.

[검증 보고](docs/reports/P04_VALIDATION_REPORT_KO.md) · [데이터 및 권한](docs/architecture/MODEL.md) · [P05 입력](docs/project/P05_HANDOFF_KO.md)

승인 후 전체 단어로 시작한다. 이름을 지정해 단어장을 만들고 단어 추가에서 저장 대상을 선택한다. 행을 펼쳐 수정·삭제·이동·독립 복사를 실행한다. 삭제 중 중단된 단어장은 목록에서 선택해 삭제 재개를 누른다. [P05 검증](docs/reports/P05_VALIDATION_REPORT_KO.md) · [P06 인계](docs/project/P06_HANDOFF_KO.md)

## P06–P10 실행

[통합 기준](docs/project/RELEASE_P05_P10_KO.txt) · [현재 단계](NEXT_TASKS_KO.md). 사전 검색은 검색 버튼 또는 Enter로 실행하고 후보를 골라 단어장과 내용을 검토한 뒤 저장한다. 저장 단어 검색은 열람한 범위와 전체 수를 표시한다. 공동 단어장은 소유자가 이메일로 초대하고 상대방이 서비스 승인 후 전체 목록의 받은 초대에서 수락한다. 초대 메일을 보내지 않는다.

신뢰하는 개인 기기에서 이 탭의 로그인 유지와 기기 저장을 선택하면 열람한 단어 중 최대 2천 개를 7일 미만 읽을 수 있다. 오프라인에서는 권한 철회를 즉시 확인할 수 없다. 공용 기기에서는 로그인 유지를 선택하지 않는다. 업데이트 알림이 나오면 작업을 저장하고 앱 탭을 모두 닫은 뒤 다시 연다.

로컬 전체 검사는 demo-vocabulary 전용이다. 운영 후보는 검사가 끝난 뒤에만 `node scripts/release-build.mjs`와 `node scripts/verify-release.mjs`로 별도 생성·확인한다. 일반 빌드와 전체 검사는 dist를 덮어쓴다. 두 스크립트는 배포하지 않는다.

## P10 이후 변경

[AI 검색과 Worker 배포](docs/architecture/DICTIONARY.md) · [계정과 최소 단어장 정책](docs/architecture/MODEL.md). 계정 메뉴의 프로필 또는 /account에서 닉네임을 변경한다. 새 승인 계정은 빈 개인 단어장으로 시작한다. 개발 환경에서는 실제 AI 요청을 보내지 않는다.
