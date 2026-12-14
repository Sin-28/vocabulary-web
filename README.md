# SinVocab

영어 단어와 한국어 뜻을 관리하는 반응형 웹·PWA 프로젝트. [제품 명세](docs/requirements/PRODUCT_SPEC_KO.md) · [시나리오 및 인수 기준](docs/project/REQUIREMENTS_TRACEABILITY.md) · [P01 검증](docs/reports/P01_VALIDATION_REPORT_KO.md)

P01 제품 명세 완료 · 개발 기반 v0.1.0. 소스는 Public이며 단어 데이터 접근은 승인된 사용자로 제한한다. 개발 서버는 P03 프로토타입, 빌드는 P00 실행 확인용이다. [시작 안내](START_HERE_KO.md) · [로컬 환경](docs/environment/LOCAL_DEVELOPMENT.md) · [로드맵](ROADMAP.md).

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

## P03 개발 화면

`npm run dev` → http://127.0.0.1:5173/ → 일반 사용자 → Google 로그인 모의 실행. 실제 사용자 정보 입력 금지. 새로고침하면 초기화된다. [검토 가이드](docs/design/P03.md) · [검증](docs/reports/P03_VALIDATION_REPORT_KO.md)
