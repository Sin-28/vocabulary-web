# SinVocab P02 — System Architecture, Data Model & Security Design

사용자가 P02 실행을 요청했을 때 설계·조사·검증과 P03 인계까지 수행하라. 제품 구현, 운영 배포, 결제, 키 발급, 대용량 DB 수집 및 P03 착수는 제외한다.

1. AGENTS.md와 START_HERE_KO.md 순서로 git status -sb, PROJECT_STATE.json의 P01 완료, NEXT_TASKS_KO.md와 ROADMAP.md를 대조한다. docs/reports의 P00_VALIDATION_REPORT.md와 P01_VALIDATION_REPORT_KO.md, docs/project의 REQUIREMENTS_REGISTER.md, REQUIREMENTS_TRACEABILITY.md, OPEN_QUESTIONS.md 및 docs/requirements/PRODUCT_SPEC_KO.md를 읽는다. npm run validate 후 P02 상태를 시작하고 세부 단계마다 저장한다. docs/skills 선택표를 따라 전용 스킬을 사용한다.
2. ADR-001과 React/Vite/strict TS, Firebase demo 기본 거부를 출발점으로 논리 모델과 Firestore 경로·문서 예시, 키·인덱스·정합성 표를 작성한다. 단어장↔단어 다대다, 동철자 독립 ID, 의미별 단일 예문, 사용자별 태그 연결·메모·별표, 등록일 두 해석, 이동·삭제·동시 수정과 복구를 다룬다. 학습 필드는 만들지 않는다.
3. Google 인증, 서비스 승인과 관리자 초기화, 초대·취소·강등·철회·소유자 탈퇴를 모델링한다. 역할별 Rules get/list/create/update/delete 허용·거부표와 demo-vocabulary 시험 계획을 작성한다. ADR-002 세 대안을 비교해 개인 원본과 존재 정보 보호를 입증한다. 핵심 제품 동작 변경은 소유자에게 묻는다.
4. Dictionary Research & Evaluation에서 D01의 Free Dictionary API(영어 단어·IPA·품사·예문·발음 음성), 한국어 Wiktionary API(한국어 뜻풀이), 영어 Wiktionary API(누락 뜻·발음·품사·예문 보완)를 검증한다. OPEN_QUESTIONS 기준으로 브라우저에서 무료·API Key 없이 별도 서버 없이 실제 연동 가능한지 확인한다. run, lead, look after 등을 포함한 소규모 합법 표본으로 공급원별·통합 필드 충족률을 계산한다. 공식 약관 URL·확인일과 음성·텍스트별 라이선스, 저장·수정·공유 조건을 기록한다. 단어 추가 시에만 병렬 조회하고, 통합·중복 제거 후 사용자가 검토·수정·확정하면 Firebase에 저장하는 흐름을 설계한다. 누락·장애 시 수동 입력을 유지한다. 자체 사전 DB와 독립 사전 검색은 제외한다.
5. 전체 허가 범위 영·한 부분 검색, 중복·정렬에 로컬 순회, IndexedDB 인덱스, 변경분 동기화를 비교한다. Firestore 읽기·Rules 추가 조회와 재접속 비용을 계산한다. 기기별 TTS 검토는 P02 사용자 결정으로 폐기했다. API 음성과 성능 기준만 검토한다.
6. IndexedDB와 Firestore Cache의 단일 저장 책임을 비교한다. 읽기 전용 PWA의 계정별 캐시 수명·무효화·공간 부족 및 복귀 시 권한 재검증→동기화 순서를 설계한다. OPEN_QUESTIONS의 모든 예외와 단절 중 철회 한계를 검토한다.
7. docs/operations/FREE_TIER_POLICY.md 수치를 최신 공식 자료와 대조한다. Spark 저장·읽기·쓰기·삭제, Hosting 및 사전 전송, Actions를 본인/소수/피크별로 계산하고 초과 전 축소·중지 조건을 정한다. 배포 전 재검증한다.
8. 설계·거부 경로·비용을 상호 검토하고 요구 ID와 ADR, 추적표, 위험, 상태·이력, 검증 보고와 P03 프롬프트를 갱신한다. npm run check와 diff 검사를 실행한다. 실제 통과와 설계 예상치를 분리하며 필수 차단 시 재개 절차를 기록한다. 외부 Push는 별도 지시를 따른다.
