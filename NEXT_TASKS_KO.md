# SinVocab 다음 작업

새 계정 이전 절차와 작업 맥락은 [Context Summary](CONTEXT_SUMMARY_KO.md)에 기록했다. ChatGPT 대화 내보내기는 참고자료용이며 계정/Project 완전 이전이 아니다. P10 기준 `ca782d1`은 GitHub `main`에 있으며 현재 작업은 로컬 `codex/p10-account-handoff` (`816518c`)에 보존했다. 전체 브랜치 push는 자동 검토에서 막혔으며 공개 범위 승인을 기다린다. 미검증 로그인 복구를 `main`에 합치거나 운영 배포하지 않는다. Firebase IAM 변경도 실행하지 않는다.

이전 문서 검증: Graphify 156/801/1,360, JSON, `git diff --check`, `npm run validate` PASS. 2026-12-18 재검사는 `eslint .`가 5분 무출력 대기해 종료 코드 130으로 중단했다. format, unit, build, E2E, Rules/Auth Emulator 및 audit는 미실행. 상세 [검증 보고](docs/reports/ACCOUNT_MIGRATION_CONTEXT_REPORT_KO.md); 원인을 확인한 뒤 전체 check를 재실행한다.

로그인 후 `응답 시간 초과` 후속 수정: `다시 연결`이 Firestore 네트워크를 재시작하도록 로컬 구현. [조사·검증 보고](docs/reports/LOGIN_RECONNECT_FOLLOWUP_KO.md). 브라우저 20/20, 그래프 최신성 검사 PASS. 사용 중인 demo Emulator 포트 충돌로 Rules·세션 검사와 audit 미실행. 최종 validate 재실행은 iCloud 스킬 파일 읽기 지연으로 중단. 운영 반영은 별도 승인 필요; 배포 전 격리된 Emulator에서 `npm run check` 재실행.

P10 COMPLETE · 28/28 · [운영](https://sinvocab.web.app) 9914304 · [출시 검증과 한계](docs/reports/P10_PRODUCTION_RELEASE_REPORT_KO.md) · 2026-12-15 02:14 KST 52/52, 운영 자산 9/9. [P11 인계](docs/project/P11_HANDOFF_KO.md) · 별도 요청 전 미착수.

## 과거 인계

P05 COMPLETE · 35/35. 2026-12-14 18:16 KST에 코드 9c70b63의 npm run check 43/43 PASS. [검증과 위험](docs/reports/P05_VALIDATION_REPORT_KO.md) · [ADR-009](docs/decisions/ADR-009.md) · [P06 인계](docs/project/P06_HANDOFF_KO.md). codex/p05-vocabulary 로컬 커밋만 생성. 원격 푸시와 배포는 미실시. DESIGN_REVIEW_PENDING 유지.

재개는 git status -sb → scripts/knowledge.sh --check → npm run validate → npm run check 순이다. P05 당시 그래프 입력 131개. 테스트 포트의 기존 개발 서버를 먼저 종료한다. 실행은 [로컬 안내](README.md)를 따른다. 새 외부 권한·운영 설정·결제 없이 demo-vocabulary만 사용한다.

다음 단계는 소유자의 별도 P06 Master Prompt 대기다. 네 필드 자동 입력과 검색을 준비할 때 권리 정보 보존 및 읽기 예산을 먼저 확인한다. 대량 삭제 중단 시 소유자가 해당 목록에서 삭제 재개를 선택한다.

R05 · [디자인 도구 설치 완료](docs/reports/DESIGN_SKILLS_KO.md). 20:36 KST 별도 포트 43/43 PASS. 마지막 그래프 입력 132개. 기존 서버 유지. P06 대기.

R03 / W01 · 20:48 KST [화면 개선과 검증](docs/reports/UI_REFRESH_KO.md) 44/44 PASS. 별도 포트, 그래프 입력 133개. DESIGN_REVIEW_PENDING. 로컬 미커밋 변경 유지. 재개 시 git status -sb → scripts/knowledge.sh --check → npm run validate. P06 별도 지시 대기.
