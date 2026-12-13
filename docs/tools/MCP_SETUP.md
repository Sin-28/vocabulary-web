# MCP SETUP

현재 재현 절차는 추가 MCP 없이 npm ci. 향후 도입 시 공식 버전을 고정하여 trusted .codex/config.toml의 [mcp_servers.<name>]에 command와 args 또는 url만 지정하고 codex mcp list에서 확인한다. OAuth는 codex mcp login <name>, 토큰 필요 시 bearer_token_env_var에 환경 변수 이름만 사용. 격리된 합성 리소스 읽기로 확인하고 제거 시 해당 블록과 인증을 해제한다.
