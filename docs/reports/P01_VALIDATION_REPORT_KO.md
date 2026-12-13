# SinVocab P01 검증 · 2026-12-14 KST

## 기준선과 범위

빈 작업 폴더에 지정 원격을 복제했다. git status -sb, git log --oneline -5, git remote -v, git ls-remote 및 gh repo view 기준 main과 origin/main은 b44dcfe, 기존 4커밋, 변경 없음, PRIVATE, ADMIN이다. codex/sinvocab-p01로 분기했다. P00 COMPLETE와 [이전 검증](P00_VALIDATION_REPORT.md), ADR-001, React·Vite·strict TS, demo 전용 Auth/Firestore/Hosting, 수동 Actions와 Spark 정책을 대조했다. 필수 MCP는 없고 호스트 GitHub·Figma 도구 노출과 실제 인증을 구분했다. GitHub는 gh와 Git으로 접근했다.

기존 P01 프롬프트의 6단계와 미결 질문 대신 최신 지시 12단계를 적용했다. P01.01–02 기준선과 [등록부](../project/REQUIREMENTS_REGISTER.md), .03–08 [통합 제품 명세](../requirements/PRODUCT_SPEC_KO.md), .09 [추적표](../project/REQUIREMENTS_TRACEABILITY.md), .10 로드맵과 스킬, .11 본 검토, .12 [인계](../../NEXT_TASKS_KO.md)와 [P02 프롬프트](../../prompts/P02_MASTER_PROMPT_KO.md)가 완료 조건 1–26의 근거다. 단계별 진행은 PROJECT_STATE.json에서 확인한다.

## 세 관점 검토와 재확인

- A 제품 완전성 PASS. 요청 §33의 38개 상황을 53개 사례에 대조했다. 첫 흐름에서 누락된 검색·분류·공유·오프라인 4단계를 복구했다. 개인·공동, 단일 예문, 동철자 분리, 수동 등록, 검색 제외, 역할별 거부와 범위 구분을 재확인했다.
- B 아키텍처와 보안 검토 PASS. 공동 편집의 개인 원본 침범 위험을 ADR-002로 분리했다. 소유권·개인 필드, 철회 지연, Firestore 부분 검색·읽기 예산, 라이선스·장애 대안, 기기 음성과 미래 학습 격리를 P02 입력과 대조했다. 무료 실현성과 실제 보안 검증은 후속 과제다.
- C 일관성 PASS. R03의 내보내기, 기술 위험 문서의 축출 복구, 기존 P06 FSRS와 스킬의 CSV 전제를 정정했다. P11–14 보류, 제안과 확정 구별, 요구 ID와 인계, 외부 스킬 불변을 재확인했다. 원문과 P00 기록은 보존했다.

## 실행 기록

| 검사                                   | 결과           | 범위                                                                                                                          |
| -------------------------------------- | -------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| npm ci 및 npm run validate             | PASS           | 상태 스키마, 원문 해시, 14개 스킬과 비밀 패턴                                                                                 |
| node scripts/validate-requirements.mjs | PASS           | 25개 ID, 53개 US/AC/TC와 구현 단계, 필수·잠정 요구 연결, 로컬 상대 링크                                                       |
| npm run check 최초                     | FAIL           | PROJECT_STATE.json 배열 서식에서 중단                                                                                         |
| npm run check 재실행                   | PASS           | Prettier 적용 후 validate, lint, format:check, Vitest 6건, typecheck, build, Chromium 2건, demo 에뮬레이터 5건, npm audit 0건 |
| git diff --check                       | PASS           | 추적 변경 공백 검사                                                                                                           |
| 제품 TC 및 실기기·선택 MCP·Actions     | NOT RUN        | 제품 미구현, 선택 연결 불필요, 과금 차단 미확인                                                                               |
| 운영 배포                              | NOT APPLICABLE | P09 대상                                                                                                                      |

필수 차단 없음. 기존 CLI override는 로컬만 검증했다. Java 21에서 현재 에뮬레이터는 통과했으나 CLI가 향후 Java 25 요구를 경고했다. 도구 갱신 전에 재검토한다. P02에서 무료 한도와 브라우저·사전 지원을 확인한다.

## P01.12 Git 인계

git diff --cached --check와 npm run validate PASS. 변경 36개 파일에 추가된 홈 경로·이메일 패턴 0건, 생성물 없음. 명세 커밋 2b4abf6을 git push -u origin codex/sinvocab-p01로 전송해 원격 브랜치 생성을 확인했다. main은 변경하지 않았다. lastVerifiedCommit은 이 명세 스냅샷이며 완료 상태와 본 기록은 후속 커밋에서 관리한다.

## P01 후속 확인 · 2026-12-14

기존 P01.01–12 완료 기록과 필수 산출물을 대조했다. 원격 main(b44dcfe)은 P00, 작업 브랜치(b4adb12)는 P01로 2커밋 앞섰고 양쪽 모두 로컬과 일치했다. 기존 미커밋 변경은 없었다. 위 PRIVATE는 최초 검증 당시 상태다. 후속 확인 시 GitHub는 Public이다. 공개 설정 변경 없이 현행 문서를 정정했다.

D01 단어 추가 전용 자동 입력, P02 검증 범위와 TC-054~056을 추가했다. node scripts/validate-requirements.mjs 재검사에서 요구 25개, 시나리오 56개와 로컬 링크 PASS. npm run validate에서 원문·상태·스킬·비밀 패턴 PASS. main 대비 추가된 본문에서 홈 경로·이메일·휴대전화 패턴 0건. 기존 이력의 작성자 이메일과 P00 환경 보고서의 로컬 경로는 공개 이력에 남아 있다. 제품 테스트와 외부 API 검증은 NOT RUN이다.
