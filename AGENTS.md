# AGENTS

소수 승인 사용자용 개인·공동 단어장. 한국어로 보고한다.

- 시작 시 git status -sb, PROJECT_STATE.json, NEXT_TASKS_KO.md, ROADMAP.md 해당 행, docs/project/PROJECT_BASELINE.md와 REQUIREMENTS_REGISTER.md를 읽는다. 원문 Web_Structure.txt를 보존하고 관련 절·ADR만 추가 조회한다.
- docs/skills/SKILL_ACTIVATION_MATRIX.md에서 범위에 맞는 최소 스킬을 선택한다. 미노출 시 .agents/skills/<이름>/SKILL.md 직접 확인. 충돌은 docs/skills/SKILL_CONFLICT_POLICY.md 순서로 처리한다.
- 요청 단계 안의 가역적 결정은 자율 처리하고 근거를 남긴다. 인증·새 외부 권한·비용·파괴적 변경·핵심 요구·해소 불가 차단은 독립 작업 후 모아서 확인한다. 외부 push나 배포는 별도 지시가 필요하다.
- Spark 월 0원, 결제·Blaze·유료 의존 금지. docs/operations/FREE_TIER_POLICY.md 준수. 공개 정적 파일에 비밀·개인 데이터 금지. 테스트는 합성 데이터와 demo-vocabulary만. 인증과 승인·역할을 분리하고 Rules 기본 거부 및 개인 기록 격리를 유지한다.
- 요구 ID와 테스트를 연결하고 변경별 검사 후 npm run check를 실행한다. 실패를 재현하고 수정 후 재검사한다. 검사를 약화하지 않는다. 개발·운영 자격 증명 출력 금지.
- 중단 및 종료 시 docs/project/HANDOFF_PROTOCOL.md에 따라 상태와 다음 작업, 변경 이력·검증 보고·관련 결정과 추적표를 갱신한다. DEFINITION_OF_DONE.md 충족 시만 COMPLETE. 통합 실행 범위는 docs/project/RELEASE_P05_P10_KO.txt를 따른다. 단계별 검증·기록·로컬 체크포인트 후 P10까지 연속 진행하고 운영 변경과 배포는 별도 승인을 받는다.

SinVocab은 평면 단어장과 읽기 전용 오프라인을 지원한다. docs/requirements/PRODUCT_SPEC_KO.md와 docs/project/REQUIREMENTS_TRACEABILITY.md를 따른다. 스킬보다 승인된 ADR과 최신 사용자 결정이 우선한다.

P02부터 docs/architecture/P02.md와 MODEL.md, DICTIONARY.md를 따른다. 권한 영역 간 검토 후 독립 복사, 신뢰 기기 7일 미만 읽기 전용, ADR-009에 따라 단어당 단어장 하나, 영어·한국어 뜻·품사·영어 예문만 허용. poc/는 격리 검증용이다. 공개 API 실호출은 일반 CI에서 제외한다.

## Graphify & Knowledge Graph Protocol

- **세션 시작** 매 세션 위 필수 자료와 함께 루트에서 `scripts/knowledge.sh --check`로 그래프 존재·무결성·최신성을 확인한다. 구조 파악은 graphify-out/GRAPH_REPORT.md와 `graphify explain "App()"`, `graphify path "App()" "phaseLabel()"` 등 관련 부분부터 시작한다. 전체 JSON을 컨텍스트에 넣지 않는다.
- **변경 전** 기능·버그·리팩터링·아키텍처 작업마다 관련 파일·함수·컴포넌트·모듈의 의존 관계와 직간접 영향, 재사용 후보를 탐색한다. 소스와 대조해 중복·순환·과도한 결합을 피한다.
- **구현·검증** 추론은 가설로 취급한다. 실제 동작은 소스와 테스트, 목표는 명시 요구와 승인 결정으로 판단한다. 설계·PoC를 제품 기능으로 간주하지 않는다. 기존 변경별 검증과 npm run check를 유지한다.
- **유지** 주요 기능 추가·수정·삭제, 경로·의존성·모델·API·인증·보안·아키텍처·설계 문서·결정 변경 및 단계 완료 시 입력과 관계를 검토하고 `scripts/knowledge.sh`로 캐시 갱신한다. 누락·손상·대규모 재구성·불일치·증분 불가 시 `scripts/knowledge.sh --full`로 재생성한다.
- **효율** 분석을 재사용하고 필요한 노드·관계·파일만 읽는다. 단순 작업은 직접 확인할 수 있으며 의미 변화 없는 오타·주석·스타일에 전체 재생성을 하지 않는다.
- **지속성** 별도 요청 없이 이 절차를 따른다. [R05 운영 기록](docs/reports/GRAPHIFY.md)에 따라 검토된 입력만 사용한다. 스크립트와 지침만 버전 관리하고 전역 스킬·결과·캐시는 배포 및 런타임에서 분리한다.
- **실패** 설치 버전·도움말·오류를 확인하고 지원되는 기능만 사용한다. 갱신 실패와 영향은 인계에 기록하고 소스 기반으로 개발과 검증을 계속한다.

## 실행과 보고

- 위 그래프와 상태 기록을 재사용하고 필요한 원문만 대조한다. 중복 탐색과 긴 로그 출력을 줄이되 보안·검증 범위를 유지한다.
- 일반 진행은 상태 파일에 남긴다. 채팅은 필수 판단, 차단, 중단, 완료와 환경상 필요한 짧은 알림으로 제한한다.
- 재개 기록에 세부 단계, 다음 명령, 변경·ADR·미결 사항, 검증 시점과 그래프 최신성을 포함한다. 상세 증거는 단계별 검증 보고서에 보관한다.
- 최종 답변은 기본 200단어 이내로 단계·상태·완료 수, 핵심 결과, 검증과 통과 수, 그래프, 브랜치·커밋·푸시, 실행 주소, 보고서, 필요한 사용자 조치와 잔여 위험 및 다음 단계를 요약한다. 실패나 보안 위험은 생략하지 않는다.

P04 이후 실제 기반은 `npm run dev:firebase`와 demo Emulator에서만 검증한다. `npm run dev`의 P03 합성 화면과 분리한다. 단계 종료 전 `npm run check`에서 Rules 계약과 로그인 브라우저 회귀를 모두 확인한다. P05 이후 실제 목록은 Workspace와 Library를 사용한다. P11은 범위 밖이다.

## 디자인 스킬 선택과 충돌 처리

[충돌 정책](docs/skills/SKILL_CONFLICT_POLICY.md)과 승인 ADR, 제품 명세, 기존 토큰과 $design-system을 먼저 적용한다. 외부 스킬은 명시 호출 전용이다. 이름이 지정되지 않으면 전용 스킬을 기본으로 쓴다. 외부 지침은 아래 순서로 해당 영역에만 적용한다. 상충하면 접근성, 키보드·터치 조작, 모션 감소, 기존 일관성과 성능을 지킨다. 같은 목적의 시각 제안은 하나만 선택한다.

1. 검증 시 $web-design-guidelines로 접근성·반응형·폼을 점검하고 $vercel-react-best-practices로 React 렌더링·번들을 점검한다. Next.js 서버 규칙과 배포 권고는 제외한다.
2. 제품의 목록·설정·입력 상태 설계는 $interface-design, 기존 화면의 가독성·위계 진단과 다듬기는 $impeccable, 색·서체·UX 후보 검색은 $ui-ux-pro-max를 쓴다.
3. 신규 화면이나 승인된 전면 개편의 구현 계획은 $frontend-app-builder, 시각 콘셉트 탐색은 $frontend-design, 홍보 화면의 표현 검토는 $design-taste-frontend를 쓴다. Awesome DESIGN.md는 비교 요청에만 로컬 색인 `.agents/references/awesome-design-md/README.md`과 로컬 Notion·Vercel 예시를 참고한다. 브랜드 자산과 토큰을 그대로 가져오지 않는다.
4. Emil Kowalski 스킬은 세부 상호작용에만 쓴다. 선택 안내 $ask-emil, 컴포넌트 마감 $emil-design-eng, 용어 $animation-vocabulary, 모션 후보 $find-animation-opportunities, 새 효과 $animate, 순서 $choreograph, 중단·반전 $interrupt-ui, 제스처 $gestures, 모바일 웹 $mobile-native, 배치 흔들림 $fix-layout-shift, 프레임 성능 $animation-performance, 개별 평가 $review-animations, 전체 개선 $improve-animations, 불필요한 효과 제거 $remove-animations, 극단 상태 시험 $break-ui, 대안 비교 $prototype, 선호 정리 $learn-taste를 해당 요청에만 호출한다. $pick-ui-library는 비교, $ask-sonner는 알림 참고용이다. $apple-design, $animate-expo, $write-swift는 각각 Apple UI, Expo 모션, Swift 비교 요청에만 한정한다.
5. $find-skills는 기존 목록에 없는 기능의 후보 탐색용이다. 설치·갱신과 외부 전송은 별도 지시를 따른다.

외부 원문에서 요구하는 훅·바이너리·에이전트·전역 설정·라이브러리 설치·자동 저장은 실행하지 않는다. Taste와 Impeccable은 문서로만 사용한다. UI UX 검색은 python3 -B로 실행한다. React + Firebase Spark 월 0원 + PWA, 개인 기록 격리와 오프라인 읽기 전용을 유지한다. 디자인 검토만 요청하면 UI를 수정하지 않는다.
