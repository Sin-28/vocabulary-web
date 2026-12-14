# SinVocab 다음 작업

[검증 보고](docs/reports/P03_VALIDATION_REPORT_KO.md)와 [실행 가이드](docs/design/P03.md)를 확인한다. `npm run dev`로 사용자 디자인 검토를 진행한다. 새로고침은 합성 데이터를 초기화한다. DESIGN_REVIEW_PENDING이며 P04는 별도 지시를 기다린다. [인계](docs/project/P04_HANDOFF_KO.md)

세션 시작 시 `git status -sb`, `scripts/knowledge.sh --check`, `npm run validate`와 `node scripts/validate-requirements.mjs`를 확인한다. [그래프 운영](docs/reports/GRAPHIFY.md)을 따른다. iCloud 오프로드 시 npm ci --ignore-scripts로 의존성을 복구한 뒤 npm run check를 실행한다. P03의 초기 대비·포맷·Hosting 검사 실패는 수정 후 통과했다. 실제 사전 호출과 운영 배포는 실행하지 않는다.

P02.22는 사용자 승인 후 main에 일반 푸시하고 원격 HEAD와 로컬 9c9c6be 일치를 확인했다. P03은 3aa697d에서 분기했다.

P03 기술 검증 COMPLETE · 26/26. codex/p03-prototype의 코드 521f004를 원격에서 확인했다. 사용자 디자인 검토가 남았다.
