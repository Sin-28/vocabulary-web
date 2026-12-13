# HANDOFF PROTOCOL

세부 단계마다 PROJECT_STATE.json의 현재 단계·완료·차단·시간을 갱신한다. 중단 시 안전하게 서버 종료 후 NEXT_TASKS_KO에 파일·마지막 성공·실패 명령과 코드·원인·재실행 명령·결정 필요 여부를 기록한다. 종료 시 CHANGELOG, 추적표, 관련 ADR/registry, docs/reports 검증표와 위험을 동기화하고 npm run validate. lastVerifiedCommit은 검증된 직전 코드 스냅샷이며 후속 보고 커밋과 구분한다. 재개 시 Git diff를 확인하고 변경된 입력과 미완료 지점만 재조사한다.
