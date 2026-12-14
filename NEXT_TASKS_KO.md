# SinVocab 다음 작업

P04.30 · [검증 보고](docs/reports/P04_VALIDATION_REPORT_KO.md)와 [P05 인계](docs/project/P05_HANDOFF_KO.md)를 확인한다. 별도 Master Prompt 전 P05를 시작하지 않는다. DESIGN_REVIEW_PENDING은 유지한다.

재개 시 `git status -sb` → `scripts/knowledge.sh --check` → `npm run validate` → `npm run check`. 검증 시점과 코드 커밋은 PROJECT_STATE.json에 기록한다. 기존 서버를 종료한 뒤 테스트 포트를 사용한다. ADR-002·004–008 및 [현행 권한표](docs/architecture/MODEL.md)를 따른다. [실행 방법](README.md)으로 합성 계정만 사용한다. 실기기·운영 OAuth·배포는 미실시다.

P04 COMPLETE · 30/30. codex/p04-foundation의 7112a33을 GitHub에 푸시하고 원격 일치를 확인했다.
