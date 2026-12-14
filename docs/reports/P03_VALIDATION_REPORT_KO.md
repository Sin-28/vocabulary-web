# P03 검증 · 2026-12-14 KST

기준선은 main과 origin HEAD 3aa697d다. 9c9c6be 이후 로컬에 있던 R05 그래프 운영 변경을 보존하고 P03 입력·관계에 통합했다. [사용자 검토 가이드 및 화면 15장](../design/P03.md) · [다음 단계 입력](../project/P04_HANDOFF_KO.md)

## 단계별 결과

| P03 | 상태 | 근거                                                                             |
| --- | ---- | -------------------------------------------------------------------------------- |
| 01  | PASS | 기준선 validate, 요구 등록부 D02와 ADR-008. 원문과 이전 보고서 보존              |
| 02  | PASS | 세 방향 비교 후 Balanced Knowledge Management 선택                               |
| 03  | PASS | 평면 목록과 상세 해시 경로, 권한 및 잘못된 경로 처리                             |
| 04  | PASS | 가이드 A–J와 합성 계정·사전·오류 복구                                            |
| 05  | PASS | CSS 변수와 두 테마                                                               |
| 06  | PASS | apple, equipment, subtle, lead 두 발음, kinematics의 IPA 여섯 문자열과 혼합 문장 |
| 07  | PASS | 800px과 480px 분기, 긴 문장과 목록 재배치                                        |
| 08  | PASS | Field, Select, Modal 및 기본 HTML 컨트롤                                         |
| 09  | PASS | Prototype, Workspace, Navigation과 기기별 탐색                                   |
| 10  | PASS | 개발 전용 로그인, 대기·거부·철회·만료·계정 전환                                  |
| 11  | PASS | 개인 및 공동 목록 생성·이름·삭제와 빈 목록                                       |
| 12  | PASS | 목록, 상세, 추가 의미 수, 예문과 소속                                            |
| 13  | PASS | 공용 Editor, 의미 추가·제거·순서, 필수값과 저장 실패 복구                        |
| 14  | PASS | 합성 Provider, Enter와 조회 버튼, 후보 선택과 누락 및 실패 상태                  |
| 15  | PASS | 영어·한국어 전체 검색과 필터·정렬, 소속 이동                                     |
| 16  | PASS | 개인 태그 생성·수정·삭제, 연결 및 즐겨찾기                                       |
| 17  | PASS | 역할별 메뉴, 초대·철회, 같은 영역 재사용·이동과 독립 복사                        |
| 18  | PASS | 계정·테마·신뢰 설정과 관리자 전용 모의 승인                                      |
| 19  | PASS | 읽기 전용, 온라인 복귀, 기간 만료, 설정의 장애 모의 전환                         |
| 20  | PASS | Chromium axe 및 실제 키보드 이벤트. WCAG 2.2 AA는 설계 목표                      |
| 21  | PASS | 9개 뷰포트와 글자 확대                                                           |
| 22  | PASS | React, 도메인, 저장소와 Provider 경계. 외부 연결 없음                            |
| 23  | PASS | Playwright 16건, 기존 2건 포함                                                   |
| 24  | PASS | 비교 화면을 직접 검토해 두 차례 수정 후 재확인                                   |
| 25  | PASS | npm run dev, 계정·초기화·검토 절차와 비교 PNG                                    |
| 26  | PASS | 코드 521f004 원격 일치 확인 및 P04 인계                                          |

## 검증 기록

- npm run validate, node scripts/validate-requirements.mjs, git diff --check. 상태 스키마, 원문 해시, 스킬 15개, 시크릿, 요구 25개와 시나리오 60개, 로컬 링크를 확인했다. 합성 데이터만 사용하고 PNG에는 모의 환경만 담았다. 패키지·잠금 의존성과 CI 변경 없음. 외부 서체·이미지·실제 사전 콘텐츠와 신규 라이선스 의무 없음.
- npm run check PASS. ESLint, Prettier, Vitest 7/7, TypeScript strict, Vite build, Playwright 16/16, demo-vocabulary Auth·Firestore·Hosting 5/5, npm audit 취약점 0건. 기존 P00 검사 파일 그대로 유지. Java 25 관련 CLI 차기 버전 경고가 남는다.
- 별도 node --test poc/domain.mjs 5/5, Firestore demo 에뮬레이터에서 node --test poc/security.mjs 1/1. node poc/local.mjs 격리와 만료·오프라인·계정 전환 PASS. 총 34개 테스트에 로컬 측정 스크립트는 별도로 집계했다. 실제 공급원 호출과 배포는 제외했다.
- src와 빌드에서 음성 필드·재생·합성 API를 검색하고 provider와 저장 모델을 검토했다. 개발용 로그인과 합성 사전 문자열도 빌드 JS에 없다. 기존 P02 통계는 과거 자료다. 로컬 design-system, dictionary-automation, free-tier-management만 변경했다.
- Chromium 160 headless에서 320×568, 375×812, 390×844, 430×932, 768×1024, 1024×768, 1280×800, 1440×900, 1920×1080을 두 테마에서 검사했다. 홈·검색·필터·다의어·긴 단어와 긴 뜻·예문·입력창에서 문서와 대화상자 가로 넘침을 검사했다. 375px에서는 루트 글자 200% 확대를 추가했다. 390과 1280에서 홈과 입력창의 두 테마 axe 검사, 초점 이동·Enter·Escape와 편집 취소를 검증했다. 실제 브라우저 확대와 글자 크기 변경은 구분한다.
- 최초 iCloud 의존성 지연으로 동일 잠금 파일의 임시 복제에서 재현하고 원본에 npm ci --ignore-scripts 후 다시 검증했다. 중복 Vite 프로세스를 종료했다. ESLint 전각 공백, 포맷 두 파일 및 Hosting 제목 회귀를 수정했다. 빌드는 기존 P00 제목과 확인 페이지를 유지한다.
- Graphify 시작 98파일·459노드·546관계. 기존 App→phaseLabel 확인 후 개발 모드 경로를 분리했다. iCloud AST 캐시 지연으로 기존 캐시를 보관하고 전체 재생성했다. Prototype→Workspace와 Workspace→transfer를 소스에 대조했다. UI→mock→domain 방향이며 domain은 UI를 참조하지 않는다. 중복 폼은 Editor로 통합했다. 정적 그래프만으로 동적 호출이나 미사용 경로 전체를 확정하지 않는다.

## 시각 검토 및 위험

1. 최초 비교에서 다크 전환 직후 선택 메뉴와 기본 버튼의 전경·배경이 서로 다른 시점에 바뀌었다. axe도 390 및 1280에서 대비 실패를 기록했다. 배경 전환을 제거했다. 상세 캡처에 직전 목록이 남아 화면 제목 확인 후 촬영하도록 바꿨다. 재실행 13/13 통과.
2. 두 번째 비교에서 좁은 화면의 입력 여백, 첫 초점이 취소에 놓이는 문제, 오류 수정 후에도 남는 이전 안내와 후보 검토 시 예문 누락을 확인했다. 480px 이하 대화상자 조정, 첫 입력 초점과 복귀, 입력 시 오류 제거, 후보별 예문·번역 표시를 적용했다. 공동 목록은 윤곽을 구별하고 역할과 개수를 분리했다. 최종 캡처와 16건으로 다시 확인했다.
3. 시각·조작·반응형·접근성·공학 관점에서 목록 밀도와 긴 문장, 저장 실패, 모바일 입력, 초점, 도메인 경계를 검토했다. 실제 사용자 디자인 승인은 DESIGN_REVIEW_PENDING이다. 설치된 엔진은 Chromium뿐이다. WebKit, Firefox, 실기기·가상 키보드·스크린리더는 미검증이다. 전체 영어 UI 번역은 제공하지 않는다.
4. 운영 전 위험은 중간 수준이다. 동기 메모리 저장소, 고정 역할, 수동 단절·동기화·장애 전환은 실제 보안·충돌 해결을 보장하지 않는다. 모의 관리자의 승인 목록은 독립 예시이며 계정 간 전파가 없다. 합성 후보의 출처는 검토용이다. [P04 인계](../project/P04_HANDOFF_KO.md)의 교체 경계를 유지한다. P03 개발 범위에서 알려진 Critical·High 결함 없음.

## Git

codex/p03-prototype 작업 브랜치. main 변경·강제 푸시·운영 배포 없음. 코드 [521f004](https://github.com/Sin-28/vocabulary-web/commit/521f004a7f033f1d06de4d84a27fdc1349b7f709)를 일반 푸시 후 git ls-remote로 일치를 확인했다. iCloud 객체 지연으로 임시 복제에서도 동일한 트리와 커밋을 확인했다. 이후 종료 기록 커밋은 별도다.

기술 단계 COMPLETE · 26/26. DESIGN_REVIEW_PENDING. 최종 입력은 108파일이며 그래프 재검사 통과. 번들의 audio 문자열은 React DOM 내부 요소 처리이며 제품 호출은 없다.
