# SKILL SECURITY REVIEW

with_server.py는 shell=True, run.js는 --eval과 child spawn, helpers 및 playwright ^1.62.0에 의존. search.py는 core/design_system과 CSV 사용. hooks/session-start는 환경에 지침 주입, OpenAI wrapper는 npx --yes 사용. Vercel Web Design은 현재 동봉 지침 사용. 비채택 패키지의 전이 의존성 안전성은 보증하지 않는다. 다운로드한 외부 스킬 스크립트 실행 없음.
Firebase 원본의 위임·고정 응답·운영 설정 제외. 242–260행 중 문서 단위 읽기와 개인정보 분리만 반영. 외부 호출과 실행 파일 없음.

2026-12-14 · [디자인 도구 검증](../reports/DESIGN_SKILLS_KO.md). 새 스킬의 자동 호출과 훅을 제외했다. UI UX 로컬 검색만 python3 -B로 확인했다.
