# P07 인계

[통합 실행 §6](RELEASE_P05_P10_KO.txt) 및 [P06 검증](../reports/P06_VALIDATION_REPORT_KO.md) 기준. Admin 승인과 소속 권한을 분리한다. 최초 관리자 지정은 계정 확인 후 승인된 콘솔에서만 한다. 이메일 확인과 초대 수락을 원자적으로 검증한다. tests/contracts.mjs와 tests/session.browser.ts에 철회·승격 방지 및 두 사용자 검증을 추가한다. 기존 개발 서버를 보존하고 P06 보고의 분리 포트로 npm run check를 실행한다.
