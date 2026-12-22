# SKILL ACTIVATION MATRIX

- 요구사항 변경과 단계 범위 조정 → $project-governance (연관 경계가 변할 때만 project-handoff)
- 모듈 경계 및 의존성 설계 → $project-architecture (연관 경계가 변할 때만 free-tier-management)
- 클라우드 기능이나 CI 사용량 변경 → $free-tier-management (연관 경계가 변할 때만 release-management)
- Auth Firestore Hosting SDK 및 에뮬레이터 변경 → $firebase-development (연관 경계가 변할 때만 firebase-security)
- Rules와 멤버십 또는 관리자 권한 변경 → $firebase-security (연관 경계가 변할 때만 firestore-document-review)
- 단어 필드 검색 소속 중복 처리 → $vocabulary-system (연관 경계가 변할 때만 data-management)
- 카드 시험 오답 복습 일정과 통계 변경 → $learning-system (연관 경계가 변할 때만 firebase-security)
- 설치 manifest 오프라인 캐시 업데이트 변경 → $pwa-development (연관 경계가 변할 때만 data-management)
- UI 토큰 컴포넌트 반응형 접근성 검토 → $design-system (연관 경계가 변할 때만 quality-assurance)
- 소속 무결성 삭제 이전 및 동기화 충돌 → $data-management (연관 경계가 변할 때만 firebase-security)
- 회귀 테스트 설계와 실패 재현 → $quality-assurance (연관 경계가 변할 때만 project-handoff)
- 버전 CI 릴리스 및 롤백 준비 → $release-management (연관 경계가 변할 때만 free-tier-management)
- 세션 중단 재개 및 단계 종료 → $project-handoff (연관 경계가 변할 때만 project-governance)
- 공유 필드 독자 변경 → $firestore-document-review
- 단어 추가 자동 입력·출처 → $dictionary-automation

디자인 외부 스킬은 [AGENTS의 역할과 우선순위](../../AGENTS.md)에 따라 명시 호출만 허용한다. 전용 design-system이 우선한다.
