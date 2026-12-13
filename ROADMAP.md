# ROADMAP

각 행은 바로 전 단계 완료와 그 산출물·상태·요구 등록부를 입력으로 한다. P00은 원문과 지시가 입력이다. 공통 완료 조건은 docs/project/DEFINITION_OF_DONE.md와 행별 검증 통과다. 명시한 산출물과 미결 위험을 다음 담당자에게 HANDOFF_PROTOCOL에 따라 넘긴다. 상세 계획은 진입 시 작성한다.

| Phase 및 목표                     | 범위와 인계물                                                | 제외          | 주요 스킬                                                | 완료 검증                     |
| --------------------------------- | ------------------------------------------------------------ | ------------- | -------------------------------------------------------- | ----------------------------- |
| P00 Development Foundation        | 개발 환경, Skills, MCP, 검증 체계                            | 제품 구현     | project-governance, quality-assurance                    | 재설치와 check                |
| P01 Product Specification         | 제품 및 기능 요구사항                                        | 스키마 확정   | project-governance, vocabulary-system                    | 모순·무주체 결정 없음         |
| P02 System Architecture           | 데이터 모델, 자동 입력 API 3종 검증, 보안, 무료 운영, 동기화 | 디자인        | project-architecture, firebase-security, data-management | 철회·동시 수정·비용 모델 검토 |
| P03 UI/UX & Design System         | 화면 설계 및 디자인 시스템                                   | 운영 데이터   | design-system                                            | 키보드·대비·다국어 검증       |
| P04 Application Foundation        | React, Firebase, 인증, PWA 기반                              | 학습 알고리즘 | firebase-development, pwa-development                    | 격리와 세션 전환              |
| P05 Vocabulary Management         | 단어장 관리                                                  | 단어 본문     | vocabulary-system                                        | 목록 CRUD와 소유권            |
| P06 Word & Dictionary Management  | 단어 관리, 추가 시 자동 입력, 검색, 필터, 정렬               | 학습          | vocabulary-system, data-management                       | 검색·참조·라이선스·수동 대안  |
| P07 Collaboration & Authorization | 공동 단어장, 권한, 사용자 승인                               | 공개 공유     | firebase-security                                        | 역할별 거부와 철회            |
| P08 Offline & Integration QA      | 오프라인, 보안, 성능, 통합 검증                              | 운영 배포     | pwa-development, quality-assurance                       | 복귀·격리·성능                |
| P09 Production Release            | 정식 배포                                                    | 유료 전환     | release-management                                       | 실기기·롤백 확인              |
| P10 Maintenance                   | 유지보수 및 개선                                             | 무승인 확장   | project-handoff, release-management                      | 회차별 감사 및 재검증         |
| P11 Flashcards                    | 암기 및 플래시카드                                           | 초기 출시     | learning-system                                          | 요구 재승인 및 개인 기록 격리 |
| P12 Spaced Repetition             | FSRS 반복 학습                                               | 초기 출시     | learning-system                                          | 요구 재승인 및 개인 기록 격리 |
| P13 Examination                   | 시험, 채점, 오답                                             | 초기 출시     | learning-system                                          | 요구 재승인 및 개인 기록 격리 |
| P14 Learning Analytics            | 학습 통계                                                    | 초기 출시     | learning-system                                          | 요구 재승인 및 개인 기록 격리 |

P09 출시 우선. P11–14는 범위 미확정이다. P04–06은 기본 거부를 유지하고 P07 권한 검증 전 외부 사용을 열지 않는다.
