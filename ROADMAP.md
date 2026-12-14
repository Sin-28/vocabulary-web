# ROADMAP

각 행은 바로 전 단계 완료와 그 산출물·상태·요구 등록부를 입력으로 한다. P00은 원문과 지시가 입력이다. 공통 완료 조건은 docs/project/DEFINITION_OF_DONE.md와 행별 검증 통과다. 명시한 산출물과 미결 위험을 다음 담당자에게 HANDOFF_PROTOCOL에 따라 넘긴다. 상세 계획은 진입 시 작성한다.

| Phase 및 목표                                  | 범위와 인계물                                                | 제외           | 주요 스킬                                                | 완료 검증                         |
| ---------------------------------------------- | ------------------------------------------------------------ | -------------- | -------------------------------------------------------- | --------------------------------- |
| P00 Development Foundation                     | 개발 환경, Skills, MCP, 검증 체계                            | 제품 구현      | project-governance, quality-assurance                    | 재설치와 check                    |
| P01 Product Specification                      | 제품 및 기능 요구사항                                        | 스키마 확정    | project-governance, vocabulary-system                    | 모순·무주체 결정 없음             |
| P02 System Architecture & Technical Validation | 데이터 모델, 자동 입력 API 3종 검증, 보안, 무료 운영, 동기화 | 디자인         | project-architecture, firebase-security, data-management | 철회·동시 수정·비용 모델 검토     |
| P03 UI/UX & Design System                      | React 합성 프로토타입과 디자인 시스템                        | 운영 데이터    | design-system                                            | 키보드·대비·다국어 검증           |
| P04 Application Foundation                     | React, Firebase, 인증, PWA 기반                              | 학습 알고리즘  | firebase-development, pwa-development                    | 격리와 세션 전환                  |
| P05 Vocabulary & Data Management               | 전체 목록·단어장·단어·이동·독립 복사                         | 사전 자동 입력 | vocabulary-system                                        | 목록·단어 CRUD와 소유권           |
| P06 Dictionary Automation & Search             | 추가 시 자동 입력, 검색, 필터, 정렬                          | 학습           | dictionary-automation, vocabulary-system                 | 검색·독립 등록·라이선스·수동 대안 |
| P07 Collaboration & Authorization              | 공동 단어장, 권한, 사용자 승인                               | 공개 공유      | firebase-security                                        | 역할별 거부와 철회                |
| P08 Offline & PWA                              | 읽기 전용 저장·PWA                                           | 운영 배포      | pwa-development, quality-assurance                       | 복귀·격리·성능                    |
| P09 Integration & Release Validation           | 통합·보안·성능 검증                                          | 출시           | quality-assurance                                        | 회귀·비용                         |
| P10 Production Release                         | 정식 배포                                                    | 유료 전환      | release-management                                       | 실기기·롤백 확인                  |
| P11 Stabilization & Maintenance                | 유지보수 및 개선                                             | 무승인 확장    | project-handoff, release-management                      | 회차별 감사 및 재검증             |
| P12 Flashcard System                           | 암기 및 플래시카드                                           | 초기 출시      | learning-system                                          | 요구 재승인 및 개인 기록 격리     |
| P13 Spaced Repetition                          | FSRS 반복 학습                                               | 초기 출시      | learning-system                                          | 요구 재승인 및 개인 기록 격리     |
| P14 Examination System                         | 시험, 채점, 오답                                             | 초기 출시      | learning-system                                          | 요구 재승인 및 개인 기록 격리     |
| P15 Learning Analytics                         | 학습 통계                                                    | 초기 출시      | learning-system                                          | 요구 재승인 및 개인 기록 격리     |

P00·P01·P02 COMPLETE. P04부터 인증·기본 거부와 로컬 저장 경계를 적용한다. P09 통과와 별도 승인 후 P10 공개. P12–15 미래 범위 미확정.

P03 기술 검증 COMPLETE · 디자인 검토 대기. P04는 소유자 Master Prompt에 따라 진행한다.

P04 COMPLETE · 30/30. Firebase 기반의 [검사 범위](docs/reports/P04_VALIDATION_REPORT_KO.md)와 [P05 인계](docs/project/P05_HANDOFF_KO.md)를 따른다. P05는 소유자 Master Prompt로 착수했다.

P05 COMPLETE · 35/35. [검증](docs/reports/P05_VALIDATION_REPORT_KO.md) · [P06 인계](docs/project/P06_HANDOFF_KO.md). P06 진행 중 · P10까지 통합 실행.

P06 39/39 · [사전·검색 검증](docs/reports/P06_VALIDATION_REPORT_KO.md) 및 [P07 인계](docs/project/P07_HANDOFF_KO.md).

P07 36/36 · [검증](docs/reports/P07_VALIDATION_REPORT_KO.md) · [P08 인계](docs/project/P08_HANDOFF_KO.md).

P08 38/38 · [검증](docs/reports/P08_VALIDATION_REPORT_KO.md) · [P09 인계](docs/project/P09_HANDOFF_KO.md).

P09 36/36 · [검증](docs/reports/P09_VALIDATION_REPORT_KO.md) · [P10 인계](docs/project/P10_HANDOFF_KO.md).

P10 15/28 · [배포 완료, 최초 관리자 확인 대기](docs/reports/P10_PRODUCTION_RELEASE_REPORT_KO.md).
