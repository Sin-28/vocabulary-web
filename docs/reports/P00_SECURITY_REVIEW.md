# P00 SECURITY REVIEW

Review B · 2026-12-13

- High 해결. 초기 npm install 보고 16건(High tar 1, Moderate 15). npm audit --json의 경로는 Firebase CLI 하위였다. ADR-001의 제한적 overrides 후 lock을 새 복제에서 설치하고 전체 audit 0건과 3개 서비스 회귀 검증을 확인했다. 보안 임계값 변경 없음.
- Medium 잔여. 전이 major 교체는 배포 등 미사용 CLI 경로 호환성을 보장하지 않는다. P09 전에 upstream과 재비교한다. 의존성 설치 스크립트는 비활성이다.
- Low. lock의 외부 resolved 호스트 중 공식 npm 외 0개. 스킬 14개는 Markdown과 Apache LICENSE만 포함한다. 외부 위임과 셸 동작을 제외했다. 새 MCP 및 자격 증명 없음.
- Rules 단일 재귀 거부, admin 주장 포함 60번의 거부 확인. 인가 허용 경로는 미구현. CI는 read-only, SHA 고정, 자격 유지·배포 단계 없음. 작업 파일 및 staged diff 검사와 합성 토큰 음성 시험을 수행했다. 감사 시점 이후 공지와 패턴 외 비밀은 별도 검토한다.

미해결 Critical/High 0건.
