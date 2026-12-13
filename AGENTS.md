# AGENTS

소수 승인 사용자용 개인·공동 단어장. 한국어로 보고한다.

- 시작 시 git status -sb, PROJECT_STATE.json, NEXT_TASKS_KO.md, ROADMAP.md 해당 행, docs/project/PROJECT_BASELINE.md와 REQUIREMENTS_REGISTER.md를 읽는다. 원문 Web_Structure.txt를 보존하고 관련 절·ADR만 추가 조회한다.
- docs/skills/SKILL_ACTIVATION_MATRIX.md에서 범위에 맞는 최소 스킬을 선택한다. 미노출 시 .agents/skills/<이름>/SKILL.md 직접 확인. 충돌은 docs/skills/SKILL_CONFLICT_POLICY.md 순서로 처리한다.
- 요청 단계 안의 가역적 결정은 자율 처리하고 근거를 남긴다. 인증·새 외부 권한·비용·파괴적 변경·핵심 요구·해소 불가 차단은 독립 작업 후 모아서 확인한다. 외부 push나 배포는 별도 지시가 필요하다.
- Spark 월 0원, 결제·Blaze·유료 의존 금지. docs/operations/FREE_TIER_POLICY.md 준수. 공개 정적 파일에 비밀·개인 데이터 금지. 테스트는 합성 데이터와 demo-vocabulary만. 인증과 승인·역할을 분리하고 Rules 기본 거부 및 개인 기록 격리를 유지한다.
- 요구 ID와 테스트를 연결하고 변경별 검사 후 npm run check를 실행한다. 실패를 재현하고 수정 후 재검사한다. 검사를 약화하지 않는다. 개발·운영 자격 증명 출력 금지.
- 중단 및 종료 시 docs/project/HANDOFF_PROTOCOL.md에 따라 상태와 다음 작업, 변경 이력·검증 보고·관련 결정과 추적표를 갱신한다. DEFINITION_OF_DONE.md 충족 시만 COMPLETE. 다음 단계는 별도 요청 후 시작한다.

SinVocab은 평면 단어장과 읽기 전용 오프라인을 지원한다. docs/requirements/PRODUCT_SPEC_KO.md와 docs/project/REQUIREMENTS_TRACEABILITY.md를 따른다. 스킬보다 승인된 ADR과 최신 사용자 결정이 우선한다.

P02부터 docs/architecture/P02.md와 MODEL.md, DICTIONARY.md를 따른다. 권한 영역 간 검토 후 독립 복사, 신뢰 기기 7일 읽기 전용, TTS 금지. poc/는 격리 검증용이다. 공개 API 실호출은 일반 CI에서 제외한다.
