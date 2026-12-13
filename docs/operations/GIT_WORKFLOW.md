# GIT WORKFLOW

git status -sb와 git diff --cached --stat 확인, 원문은 최초 기준 커밋으로 분리한다. 이후 codex/ 브랜치에서 변경 범위만 stage하고 npm run validate와 git diff --cached --check를 수행한다. lock과 라이선스를 동반한다. 개인 파일·로그·캐시 제외. 강제 push 및 자동 push 금지. 회귀는 별도 revert 커밋을 사용한다. GitHub Private 원격은 미설정이다.
