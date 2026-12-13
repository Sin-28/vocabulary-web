# CI POLICY

수동 workflow_dispatch 전용. 소유자가 Free 잔액과 초과 지출 차단, 캐시 제한을 확인한 경우에만 저장소 변수 FREE_TIER_CONFIRMED=true 설정. 미설정 시 job skip, 통과로 취급 금지. 사용 후 변수 해제. 동일 ref 중복 취소, Linux 표준 15분, contents read, 인증 유지 안 함, npm 캐시만, artifact·배포 없음. UI 변경 시 browser 선택. actions/checkout v7.0.1, setup-node v7.2.0, setup-java v6.3.0은 GitHub actions 조직 API latest release 태그의 commit SHA 확인 및 고정. 갱신 전 릴리스와 권한 재검토.
