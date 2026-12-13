# MCP RESEARCH

2026-12-13. Codex stdio/HTTP 호환 후보이며 Firebase는 공식 Codex 명시. 아래는 구성 방식 조사이며 실제 세션 인증 시험과 구별한다.

| 출처                                                                  | 방식과 인증                                        | 전송 및 위험                     | 비용과 대안                             |
| --------------------------------------------------------------------- | -------------------------------------------------- | -------------------------------- | --------------------------------------- |
| [Context7](https://github.com/upstash/context7)                       | HTTP mcp.context7.com/mcp, 키 또는 OAuth 구성      | 외부 검색어에 소스 포함 위험     | 무료 요청량 미검증, 공식 문서 직접 조회 |
| [GitHub](https://github.com/github/github-mcp-server)                 | 원격 OAuth 또는 로컬 서버 PAT                      | private 코드·이슈, 쓰기 범위     | API/플랜 제한, 로컬 git                 |
| [Firebase](https://firebase.google.com/docs/ai-assistance/mcp-server) | firebase-tools mcp stdio, 프로젝트 작업은 CLI 인증 | Google 프로젝트·리소스 변경      | 작업별 Spark 제한, demo CLI             |
| [Playwright](https://github.com/microsoft/playwright-mcp)             | @playwright/mcp stdio, 계정 불필요                 | 페이지 내용·쿠키와 브라우저 제어 | 로컬 사용료 없음, 잠금된 test           |
| [DevTools](https://github.com/ChromeDevTools/chrome-devtools-mcp)     | chrome-devtools-mcp stdio, Chrome 필요             | 디버그 세션 네트워크·텔레메트리  | 로컬 사용료 없음, 내장 DevTools         |
| [Figma](https://developers.figma.com/docs/figma-mcp-server/)          | mcp.figma.com/mcp OAuth                            | 디자인과 파일 권한               | 좌석별 한도 미검증, 로컬 명세           |
