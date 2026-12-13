# ROADMAP

각 행은 바로 전 단계 완료와 그 산출물·상태·요구 등록부를 입력으로 한다. P00은 원문과 지시가 입력이다. 공통 완료 조건은 docs/project/DEFINITION_OF_DONE.md와 행별 검증 통과다. 명시한 산출물과 미결 위험을 다음 담당자에게 HANDOFF_PROTOCOL에 따라 넘긴다. 상세 계획은 진입 시 작성한다.

| Phase 및 목표                                                       | 범위와 인계물                    | 제외                 | 주요 스킬                                                | 완료 검증                     |
| ------------------------------------------------------------------- | -------------------------------- | -------------------- | -------------------------------------------------------- | ----------------------------- |
| P00 Development Foundation                                          | 실행 환경·정책·검사·P01 프롬프트 | 제품 구현            | project-governance, quality-assurance                    | 재설치와 check                |
| P01 Requirements and Product Specification                          | 시나리오·명세·수용 조건          | 스키마 확정          | project-governance, vocabulary-system                    | 모순·무주체 결정 없음         |
| P02 System Architecture, Data Model, Security and Synchronization   | 경계·권한표·충돌 ADR             | 디자인               | project-architecture, firebase-security, data-management | 철회·동시 수정·비용 모델 검토 |
| P03 UI/UX and Design System                                         | 화면 흐름·토큰·상태 명세         | 운영 데이터          | design-system                                            | 키보드·대비·다국어 검증       |
| P04 Application Foundation                                          | 라우팅·인증·저장소·PWA 기반      | 학습 알고리즘        | firebase-development, pwa-development                    | 격리와 세션 전환              |
| P05 Vocabulary Management                                           | 승인된 CRUD·검색                 | 통계                 | vocabulary-system                                        | 중복·Unicode·권한 회귀        |
| P06 Learning and FSRS System                                        | 선정한 학습 흐름·일정 검증 자료  | 미채택 알고리즘 강제 | learning-system                                          | 가상 시계 재생·격리           |
| P07 Extended Features, Sharing and Data Management                  | 승인 공유·오프라인·복원          | 미승인 확장          | data-management, pwa-development, firebase-security      | 재접속·철회·왕복              |
| P08 Integration, Security, Performance and Compatibility Validation | 기기·위험·예산 보고              | 배포                 | quality-assurance, free-tier-management                  | 회귀·복구·성능 기준           |
| P09 Production Deployment and Device Verification                   | 승인된 Spark 배포·복구 기록      | 유료 전환            | release-management                                       | 실기기·롤백 확인              |
| P10 Maintenance and Iteration                                       | 변경 이력·점검 보고              | 무승인 확장          | project-handoff, release-management                      | 회차별 감사 및 재검증         |

P00 결과는 docs/reports/P00_VALIDATION_REPORT.md와 PROJECT_STATE.json을 기준으로 한다. 다음 단계 실행 전 NEXT_TASKS_KO.md를 확인한다.
