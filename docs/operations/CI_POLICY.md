# CI POLICY

수동 workflow_dispatch 전용. 소유자가 Free 잔액과 초과 지출 차단, 캐시 제한을 확인한 경우에만 저장소 변수 FREE_TIER_CONFIRMED=true 설정. 미설정 시 job skip, 통과로 취급 금지. 사용 후 변수 해제. 동일 ref 중복 취소, Linux 표준 15분, contents read, 인증 유지 안 함, npm 캐시만, artifact·배포 없음. UI 변경 시 browser 선택. actions/checkout v7.0.1, setup-node v7.2.0, setup-java v6.3.0은 GitHub actions 조직 API latest release 태그의 commit SHA 확인 및 고정. 갱신 전 릴리스와 권한 재검토.

## 최초 Push 전 점검 · 2026-12-13

현재 유일한 워크플로에는 push, pull_request, schedule 트리거가 없다. 최초 Push로 이 워크플로가 실행되지 않는다. workflow 파일을 올리는 OAuth 권한과 Actions 실행은 별도다. 배포 키와 운영 환경 변수는 필요 없다.

[GitHub 공식 과금 문서](https://docs.github.com/en/billing/concepts/product-billing/github-actions)에서 GitHub Free의 월 포함 연산 사용액 $12 상당, 저장 500 MB, 저장소별 캐시 10 GB를 재확인했다. 계정의 다른 작업도 포함량을 소진할 수 있다. 실제 요금제, 잔액, 지출 차단, 캐시 상한은 확인하지 않았다. 과금 차단 확인 전에는 수동 실행과 변수 활성화를 모두 보류한다. 시간 제한과 동시 실행 취소만으로 과금이 차단되지는 않는다.
