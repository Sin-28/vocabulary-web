# P00 VALIDATION REPORT

2026-12-13 · a916877 · 로컬 별도 복제. PASS는 실제 실행 결과다. 마지막 열은 조치 또는 검증 범위다. 실패 후 재검증 경위는 Review A–C에 기록했다.

| 명령                                         | 실행 / 코드                   | 결과           | 근거와 잔여 범위                                                      |
| -------------------------------------------- | ----------------------------- | -------------- | --------------------------------------------------------------------- |
| curl npm / npm install                       | 예 6→0 / 0                    | PASS           | DNS 승인 후 연결, 최초 취약점 별도 처리                               |
| npm audit --json                             | 예 최초 코드 미수집, 재검사 0 | PASS           | 초기 16건 → CLI override 후 0건                                       |
| git clone --no-local / npm ci                | 예 0 / 0                      | PASS           | 기존 시스템 캐시 사용                                                 |
| npm run dev + HTTP 조회                      | 예 1→0                        | PASS           | EPERM 해결, 두 URL 200 후 종료                                        |
| npm run typecheck                            | 예 0                          | PASS           | strict TS                                                             |
| npm run lint                                 | 예 0                          | PASS           | ESLint                                                                |
| npm run format:check                         | 예 0                          | PASS           | Prettier                                                              |
| npm test                                     | 예 0                          | PASS           | 단위 5 + SSR 통합 1                                                   |
| npm run build                                | 예 0                          | PASS           | JS 219.34 kB, gzip 68.74 kB                                           |
| npm run test:e2e                             | 예 0                          | PASS           | Chromium 2건, axe 자동 위반 0                                         |
| npm run test:security                        | 예 0                          | PASS           | Auth 설정·Hosting SPA·Firestore, Node 5개 통과, 거부 60회             |
| npm run validate                             | 예 0                          | PASS           | 상태, 원문, 스킬, 비밀 패턴. 변조 시험 3건 각각 예상 코드 1 후 복원 0 |
| quick_validate.py / codex debug prompt-input | 예 0 / 1→0                    | PASS           | 승인 후 지침과 14개 인식                                              |
| npm run check                                | 예 0                          | PASS           | 전체, 최종 npm audit 0건                                              |
| git diff --cached --check                    | 예 0                          | PASS           | 개발 기반 커밋                                                        |
| GitHub Actions / 선택 MCP 연결               | 아니요 —                      | NOT RUN        | 계정 비용·권한 불필요, 로컬 경로 검증                                 |
| 운영 배포 / 실제 사용자 로그인               | 아니요 —                      | NOT APPLICABLE | P00 제외                                                              |

## 2026-12-13 GitHub 연결 전 재검증

main 026f9ba에서 npm run check 종료 0. Vitest 6건, Chromium 2건, 에뮬레이터 테스트 5건 통과, npm audit 취약점 0건. git fsck --full 및 원격 연결 전 검사 결과는 [Git 운영 기록](../operations/GIT_WORKFLOW.md)에 정리했다. 원격 작업은 P00 필수 통과 조건과 별도로 관리한다.

GitHub 후속 작업에서 최초 Push와 원격 main SHA 일치를 확인했다. 원격 CI 실행 및 Firebase 배포는 요청하지 않았다.
