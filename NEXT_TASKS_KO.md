# SinVocab 다음 작업

P10.13 BLOCKED · 15/28 완료. [운영](https://sinvocab.web.app)과 GitHub main에 16e37d0 반영. 배포·푸시·병합 승인 완료. [검증 및 복구](docs/reports/P10_PRODUCTION_RELEASE_REPORT_KO.md) · 2026-12-15 01:48 KST 52/52, 운영 9/9. git status -sb → scripts/knowledge.sh --check → npm run validate. 소유자 로그인과 본인 UID 대조 후 관리자 지정·운영 스모크 검증을 이어간다. 최초 신청자 자동 승인 금지. 스킬 작업 트리 변경 유지. P11 미착수.

## 과거 인계

P05 COMPLETE · 35/35. 2026-12-14 18:16 KST에 코드 9c70b63의 npm run check 43/43 PASS. [검증과 위험](docs/reports/P05_VALIDATION_REPORT_KO.md) · [ADR-009](docs/decisions/ADR-009.md) · [P06 인계](docs/project/P06_HANDOFF_KO.md). codex/p05-vocabulary 로컬 커밋만 생성. 원격 푸시와 배포는 미실시. DESIGN_REVIEW_PENDING 유지.

재개는 git status -sb → scripts/knowledge.sh --check → npm run validate → npm run check 순이다. P05 당시 그래프 입력 131개. 테스트 포트의 기존 개발 서버를 먼저 종료한다. 실행은 [로컬 안내](README.md)를 따른다. 새 외부 권한·운영 설정·결제 없이 demo-vocabulary만 사용한다.

다음 단계는 소유자의 별도 P06 Master Prompt 대기다. 네 필드 자동 입력과 검색을 준비할 때 권리 정보 보존 및 읽기 예산을 먼저 확인한다. 대량 삭제 중단 시 소유자가 해당 목록에서 삭제 재개를 선택한다.

R05 · [디자인 도구 설치 완료](docs/reports/DESIGN_SKILLS_KO.md). 20:36 KST 별도 포트 43/43 PASS. 마지막 그래프 입력 132개. 기존 서버 유지. P06 대기.

R03 / W01 · 20:48 KST [화면 개선과 검증](docs/reports/UI_REFRESH_KO.md) 44/44 PASS. 별도 포트, 그래프 입력 133개. DESIGN_REVIEW_PENDING. 로컬 미커밋 변경 유지. 재개 시 git status -sb → scripts/knowledge.sh --check → npm run validate. P06 별도 지시 대기.
