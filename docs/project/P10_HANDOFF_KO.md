# P10 운영 인계

[검증된 후보](../reports/P09_VALIDATION_REPORT_KO.md) 02ef1c3 · 대상 sinvocab. 통합 지시 §9에 따라 2026-12-15 운영 배포·push·검증 후 main 병합 승인을 받았다. [정식 출시 완료](../reports/P10_PRODUCTION_RELEASE_REPORT_KO.md). 아래는 배포·복구 절차이며 최초 관리자 지정은 반복하지 않는다. P11 미착수.

1. git status -sb, scripts/knowledge.sh --check, npm run validate. CLI 대상·활성 Web App·Spark·Google 승인 도메인과 운영 릴리스의 변동을 재확인한다. 승인된 정확한 후보로 node scripts/release-build.mjs 후 node scripts/verify-release.mjs. 일반 빌드를 사이에 실행하면 dist가 바뀐다.
2. 운영 Rules는 2026-12-14T11:59:39.372105Z 기본 거부판 SHA256 ecf30f940747dcc3c5ba4993093e9a11ac9fc5df7e14b2a1512d2446923d84eb였다. 직전 ruleset 참조를 안전한 관리 환경에 보존한다. 후보 Rules f499e534c1d024a181df8527ea249be734a4bb5d96ee657922cddc3f2741a944, 색인 11b41c86b21d08079e7504f41ec1731d5c16650c36f16a511f968149bea2f4f3.
3. 승인 후 `firebase deploy --only firestore:rules --project sinvocab` → `firebase deploy --only firestore:indexes --project sinvocab`. 기존 복합 색인 0개였다. 삭제 요구나 예상치 못한 변경이면 중단한다. 모든 필수 색인 READY 확인 후 Google 제공자·도메인을 재확인하고 `firebase deploy --only hosting --project sinvocab`을 실행한다.
4. https://sinvocab.web.app 의 HTTPS와 SPA·정적 자산을 확인한다. 소유자가 Google 로그인 후 본인 UID를 확인한다. [관리자 지정](../reports/P07_VALIDATION_REPORT_KO.md)은 신원 및 권한 확인 후에만 한다. 통합 지시 §9의 최소 운영 스모크 테스트, 비용·용량과 계정별 권한을 확인한다. 별도 승인된 경우만 원격 브랜치 push 및 검증된 main 병합을 수행한다.
5. Hosting은 최초 배포 전 릴리스 0개였다. 최초 실패 시 공개 중단을 우선하고 기존 버전이 생긴 이후에는 콘솔의 이전 검증 릴리스로 복구한다. 보안 사고 시 직전 거부 Rules를 복원하고 로그인과 데이터 접근 차단을 재검증한다. 새 색인은 호환성을 확인할 때까지 유지한다. Hosting 복구로 Firestore 데이터는 복원되지 않는다. 사용자 데이터 삭제나 역마이그레이션은 자동 실행하지 않는다.
