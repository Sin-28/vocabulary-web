# SinVocab 요구사항 등록부

2026-12-14 사용자 P01 §§5–38 기준. 원문 Web_Structure.txt §§1–7,11 및 P00 ID를 계승한다. [기능 명세](../requirements/PRODUCT_SPEC_KO.md)와 [검증 시나리오](REQUIREMENTS_TRACEABILITY.md)가 상세 기준이다. 분리된 세부 ID가 이전 포괄 항목보다 우선한다.

| ID  | 상태             | 요구 및 출처                                                                                               |
| --- | ---------------- | ---------------------------------------------------------------------------------------------------------- |
| R01 | CONFIRMED        | §25 Google 인증, 소유자에 의한 서비스 승인과 사용자 설정                                                   |
| R02 | CONFIRMED        | §30 및 후속 공개 승인에 따른 GitHub Public, Spark 무료 Hosting, 월 0원                                     |
| R03 | CONFIRMED        | §5,32 PC·모바일 반응형 PWA, 로컬 계산 우선, 공유 기기 보호                                                 |
| R04 | CONFIRMED        | §26–27 기본 거부, 개인 격리, 최소 권한, 합성 테스트                                                        |
| R05 | CONFIRMED        | §36,41 재현 가능한 검증과 인계, 운영 무결성                                                                |
| C01 | CONFIRMED        | §7–10 평면 개인·공동 단어장과 영어·한국어 단어 관리                                                        |
| C02 | DEFERRED         | §36 학습·시험·분석 P12–15                                                                                  |
| C03 | CONFIRMED        | §27–29 초대·역할·철회 및 온라인 복귀                                                                       |
| C04 | TECHNICAL_REVIEW | §44 기존 users, decks/words, learning_records, review_logs, allowed_users 초안 재평가. 학습 경로 구현 보류 |
| C05 | DEFERRED         | §36 AI 정보 생성                                                                                           |
| W01 | CONFIRMED        | 영어·한국어 뜻 필수, 의미별 선택 품사와 영어 예문 하나                                                     |
| W02 | CONFIRMED        | §11 공백 포함 표현                                                                                         |
| W03 | CONFIRMED        | §12 중복 경고와 독립 등록                                                                                  |
| W04 | CONFIRMED        | 한 소속, 원자 이동, 독립 복사와 개별 삭제                                                                  |
| W05 | CONFIRMED        | 전체 단어 기본 목록·복수 행 펼치기                                                                         |
| S01 | CONFIRMED        | §15–17 전체 검색·이동                                                                                      |
| S02 | CONFIRMED        | §18–19 필터·정렬                                                                                           |
| D01 | CONFIRMED        | 추가 요청에 따라 명시적 AI 사전 조회, 실패 시 수동 입력                                                    |
| D02 | CONFIRMED        | AI 결과 8항목 검토 후 W01 네 필드 저장                                                                     |
| O01 | CONFIRMED        | §28–29 신뢰 기기 마지막 서버 확인부터 7일간 읽기 전용                                                      |
| N01 | CONFIRMED        | §31 응답성과 전송량 최적화                                                                                 |
| U01 | PROPOSED         | 선택 설명, 단어장 필터, 양방향 정렬과 접근성                                                               |
| T01 | TECHNICAL_REVIEW | §12–13,19,23–24,27–31,44 P02 결정 목록 전체                                                                |
| F01 | DEFERRED         | 오프라인 사전과 추가 입력 UX 연구                                                                          |
| X01 | EXCLUDED         | §7,9–10,15,18–19,27–28,36 초기 제외 목록 전체 및 자체 사전 DB                                              |

CONFIRMED 사용자 확정, PROVISIONAL 현재 허용하되 변경 가능, PROPOSED 미승인 기본안, DEFERRED 후속 결정·개발, EXCLUDED 초기 제외, TECHNICAL_REVIEW 후속 기술 판단.

## 변경 근거

최신 요청 > 기존 사용자 제약 > 무료·보안 > 승인 ADR > 프로젝트 문서 > 전용 스킬 > 외부 스킬·공식 자료 > 기술 판단. §36에 따라 R03 내보내기와 C03 파일 교환을 X01/F01로 분리했다. §20에서 수동 부담 경감을 위해 C05의 사전을 D01로 승격했다. §5,37에 따라 단어 관리가 우선이므로 C02를 이관했다. 로그인과 언어는 결정됐고 스키마는 P02 설계안이다.

## P04 적용

소유자 P04.01–30 기준으로 R01–05, C01·03·04, W01–05, D02, O01, N01의 기반을 구현한다. 실제 CRUD P05, 검색·사전 P06, 초대·승인 관리 P07, 오프라인 동기화 P08의 제품 인수와 분리한다. [근거](../reports/P04_VALIDATION_REPORT_KO.md)

P05 소유자 지시로 W01·04·05, D02를 재정의했다. W05의 과거 의미는 폐기했다. [변경표](../decisions/ADR-009.md) 기준으로 과거 TC 번호를 유지한다.

[통합 명세 §2](RELEASE_P05_P10_KO.txt)가 D01–02, S01–02를 갱신한다. 별도 조회 페이지, 실패 시 명시적 선택, 단어장별·전체 범위, 부분 로딩 표시와 생성일 양방향 정렬을 적용한다. ADR-009 유지.
