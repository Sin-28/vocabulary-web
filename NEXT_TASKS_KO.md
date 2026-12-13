# SinVocab 다음 작업

P01 산출물은 [제품 명세](docs/requirements/PRODUCT_SPEC_KO.md), [인수 기준](docs/project/REQUIREMENTS_TRACEABILITY.md), [검증 보고서](docs/reports/P01_VALIDATION_REPORT_KO.md)에 있다. 재개 시 git status -sb와 npm run validate 후 PROJECT_STATE.json의 완료 여부를 확인한다.

P01 완료 후 사용자 요청이 있을 때만 [P02 설계 프롬프트](prompts/P02_MASTER_PROMPT_KO.md)를 실행한다. [참조 권한 결정](docs/decisions/ADR-002.md)과 [기술 검토 및 사전 평가표 항목](docs/project/OPEN_QUESTIONS.md)이 필수 입력이다. Actions 과금 차단 확인 전 수동 CI도 실행하지 않는다. 운영 배포는 P09 별도 승인 대상이다.

P02의 사전 조사 범위는 D01의 단어 추가 전용 API 3종이다. 브라우저 직접 연동, 데이터 충족률과 이용 조건은 미검증이다.
