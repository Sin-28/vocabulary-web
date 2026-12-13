# CODEX CAPABILITIES

[OpenAI 매뉴얼](https://developers.openai.com/codex/) 확인. [지침](https://developers.openai.com/codex/guides/agents-md/)은 Codex home 이후 Git 루트→현재 경로, 디렉터리마다 override 우선 한 파일, 가까운 지침 우선. [Skills](https://developers.openai.com/codex/skills/)는 현재→루트 .agents/skills 및 사용자 ~/.agents/skills. YAML name/description과 Markdown 본문. $이름 또는 설명 매칭 후 본문 로드. [명세](https://agentskills.io/specification).
CLI exec resume 지원. 장시간 작업은 세션 기억에 의존하지 않고 Git과 상태 파일로 복구. 호스트 병렬 도구·서브에이전트·예약 도구 노출, 이번 작업은 독립 조사 병렬화와 npm 로컬 실행만 사용. GitHub 커넥터 권한과 Git remote는 별도.
