# SKILL REGISTRY

skills.lock.json이 기준이다. firestore-document-review는 Google 원본의 수정본이며 나머지는 이 저장소에서 관리한다. 각 경로 및 체크섬은 npm run validate로 검사한다.

P01 활성 스킬 14개는 공식 quick_validate.py 및 로컬 CLI 검색 검증을 통과했다. 외부 수정본은 1개다.

P01 전용 13개 v0.2.0. 사전은 vocabulary-system과 project-architecture, free-tier-management에서 분담한다. 외부 수정본은 P00 버전을 유지한다.

P02는 로컬 14개와 외부 수정본 1개다. dictionary-automation은 공급원 파싱과 권리 검증을 담당하고 vocabulary-system은 저장 단어와 검색을 담당한다. 변경한 로컬 10개 v0.3.0의 해시는 npm run validate로 확인한다.

P03 로컬 v0.4.0은 design-system, dictionary-automation, free-tier-management다. 두 테마 검증과 ADR-008에 맞춰 지침·잠금 해시를 변경했다. 외부 스킬은 변경하지 않았다.

2026-12-14 R05 · 로컬 14 + 외부 수정본 32 = 46. [출처·전체 추가 목록](../reports/DESIGN_SKILLS_KO.md).
