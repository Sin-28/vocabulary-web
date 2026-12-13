# P01 MASTER PROMPT KO

이 저장소에서 P01 Requirements and Product Specification만 수행하라. 구현·배포·P02 착수는 제외한다.

1. AGENTS.md를 따르고 git status -sb, PROJECT_STATE.json, NEXT_TASKS_KO.md, ROADMAP.md, Web_Structure.txt, docs/project 등록부·추적표·미결 질문, docs/reports/P00_VALIDATION_REPORT.md 및 P00_KNOWN_ISSUES.md를 확인하라. P00 v0.1.0은 demo 전용 기반이며 원격 CI·실사용 인증·오프라인은 미검증이다.
2. npm run validate로 원문·스킬과 상태를 확인하라. 새 환경은 LOCAL_DEVELOPMENT 절차로 npm ci 후 check를 수행한다. 기존 증거와 차이가 있으면 원인을 기록하고 필수 차단부터 해결한다. P00 COMPLETE를 확인한 후 P00 상태를 Git에 보존하고 P01.01 IN_PROGRESS로 전환한다.
3. SKILL_ACTIVATION_MATRIX에서 project-governance를 중심으로 관련 vocabulary-system, learning-system, firebase-security, free-tier-management 등을 범위별로 선택한다. 실제 선택한 본문만 읽는다.
4. P01.01 원문과 신규 결정을 ID별 확정·가정·후보·제외로 분류한다. P01.02 개인·공동 사용자의 첫 진입, 단어 관리, 학습, 오프라인, 공유 철회, 복구 시나리오와 예외를 작성한다.
5. P01.03 OPEN_QUESTIONS에서 답한 항목을 제거하고 이름·언어·필드·학습·시험·통계·공유·보존·우선순위 등 핵심 판단만 대안과 영향으로 한 번에 묻는다. 독립 작업은 계속한다. 미응답을 승인으로 해석하지 않는다. UI 세부 결정은 P03에 둔다.
6. P01.04 docs/requirements/PRODUCT_SPEC_KO.md에 범위, 제외, 우선순위, 사용자 흐름, 보안·비용·접근성·기기 조건을 기록한다. ACCEPTANCE_CRITERIA_KO.md에 ID별 Given/When/Then 정상·실패·권한 거부 조건을 작성한다. FSRS, Dexie, 로그인 방식과 데이터 경로는 채택 근거가 생기기 전까지 후보로 둔다.
7. P01.05 등록부·추적표를 갱신하고 누락·모순·검증 불가 문구·무료 한도 충돌을 검사한다. P01.06 검증 보고서와 P02 설계 입력·미결 위험을 작성하고 상태·다음 작업·변경 이력을 동기화한다. npm run check를 실행하고 실패 시 수정 후 재검증한다.
8. 필수 결정 확인, 모든 요구의 출처·수용 조건 및 추적 가능성, 보안·무료 적합성, 필수 검사 통과와 인계 완료 시만 COMPLETE로 한다. 미결 필수 결정은 BLOCKED와 재개 명령을 남긴다. 한국어로 결과를 보고하고 종료한다.
