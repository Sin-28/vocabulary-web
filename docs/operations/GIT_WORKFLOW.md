# GIT WORKFLOW

git status -sb와 git diff --cached --stat 확인, 원문은 최초 기준 커밋으로 분리한다. 이후 codex/ 브랜치에서 변경 범위만 stage하고 npm run validate와 git diff --cached --check를 수행한다. lock과 라이선스를 동반한다. 개인 파일·로그·캐시 제외. 강제 push 및 자동 push 금지. 회귀는 별도 revert 커밋을 사용한다. 현재 원격은 [Sin-28/vocabulary-web](https://github.com/Sin-28/vocabulary-web)이며 사용자 승인으로 Public 전환되었다. 아래 Private 표기는 최초 연결 당시 기록이다. 공개 범위는 별도 지시 없이 변경하지 않는다.

## 최초 원격 연결 준비 · 2026-12-13

- 기준 main 026f9ba. 기존 커밋 3개, 추적 파일 96개, 원격과 upstream 없음. git fsck --full 정상.
- 사용자 지정 소유자는 Sin-28이다. 대상은 Private Sin-28/vocabulary-web으로 한정한다. 다른 계정의 커넥터 조회 결과 404로는 존재 여부를 판단할 수 없다. gh api user --jq .login 결과가 Sin-28과 일치할 때만 동명 저장소를 다시 확인한다. 동명 항목이나 권한 오류가 있으면 생성과 Push를 중단한다.
- 최초 이력 187개 파일 버전과 커밋 메시지의 비밀 패턴 검사에서 일치 없음. .env.example에는 데모 ID만 포함한다. dist, node_modules, 테스트 결과 및 디버그 로그는 무시된다. 외부 수정 스킬의 Apache-2.0 LICENSE와 출처를 추적한다.
- 기존 커밋 작성자·커미터 이름 및 일반 이메일과 환경 보고서의 사용자 홈 경로는 개인 식별 가능 정보다. 실제 값은 여기 기록하지 않는다. 현재 파일만 수정해도 이전 커밋에는 남는다. 전송 전 이력 범위 동의를 받는다.
- GitHub CLI 2.102.1 설치. 승인과 인증 이후 비어 있는 Private 저장소만 생성한다. 소유자와 visibility, 쓰기 권한, 원격 refs 및 origin의 fetch/push URL을 확인한 뒤 승인한 브랜치만 일반 Push한다. 이후 ls-remote의 main SHA와 로컬 SHA, upstream, Private 유지 여부를 대조한다. 강제 Push와 자동 배포는 금지한다.

Sin-28 인증 후 CLI 재검증에서 계정 일치와 repo 및 workflow 권한을 확인했다. 단건 조회 404, 비공개 포함 소유 저장소 전체 조회에서 대소문자 무시 동명 항목 0개. 사용자가 기존 작성자 정보와 경로를 포함한 이력 보존을 승인했다.

## 최초 Push 결과

Sin-28으로 재인증 상태와 중복 여부를 확인한 뒤 Private 저장소를 생성했다. 쓰기 권한과 빈 원격, origin의 fetch 및 push 주소 일치를 확인했다. main만 일반 Push했으며 origin/main 추적을 설정했다. 원격 main의 최초 SHA는 로컬과 동일한 026f9ba62702e545240c497a4a93eab40ca5eea2였다. 이력 재작성과 강제 Push는 없었다.
