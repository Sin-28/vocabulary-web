# R05 디자인 도구 설치 검증 · 2026-12-14 20:36 KST

이 기록은 소유자의 로컬 작업 공간 기준이다. 추가 스킬·참고 자료와 해당 잠금 파일 변경은 출시 후보에서 제외한다. 요청 11종을 프로젝트에 반영했다. 기존 15개를 보존하고 외부 31개를 추가했다. [전체 목록과 SHA256](../../skills.lock.json) · [선택 기준](../../AGENTS.md) · [Codex 스킬 형식](https://developers.openai.com/codex/skills/)

## 공식 저장소 기본 브랜치의 확인 시점 커밋

- [VoltAgent/awesome-design-md](https://github.com/VoltAgent/awesome-design-md/tree/f263c872e7ca1d41581cfee762df0017ce9018cc) · MIT · [색인](https://github.com/VoltAgent/awesome-design-md/blob/f263c872e7ca1d41581cfee762df0017ce9018cc/README.md), [Notion](https://github.com/VoltAgent/awesome-design-md/blob/f263c872e7ca1d41581cfee762df0017ce9018cc/design-md/notion/DESIGN.md), [Vercel](https://github.com/VoltAgent/awesome-design-md/blob/f263c872e7ca1d41581cfee762df0017ce9018cc/design-md/vercel/DESIGN.md). 미포함 상대 링크는 원본으로 연결했다.
- [Leonxlnx/taste-skill](https://github.com/Leonxlnx/taste-skill/tree/952435f63acece7d2fcb4b4d3c1786c1c43603e0) · MIT · `$design-taste-frontend`
- [anthropics/skills](https://github.com/anthropics/skills/tree/c82f95bc9d46711013adb11f692bcd915f559ce0) · Apache-2.0 · `$frontend-design`
- [pbakaus/impeccable](https://github.com/pbakaus/impeccable/tree/f62fb69834780a3794a15656a1121ed51e915c05) · Apache-2.0 · `$impeccable`
- [nextlevelbuilder/ui-ux-pro-max-skill](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill/tree/dc798091282c826f85948d65968ac75492e62b9d) · MIT · `$ui-ux-pro-max`
- [openai/plugins](https://github.com/openai/plugins/tree/31d70cc1dabdeb08f4e12e9b2209de4d262e7f96) · MIT · `$frontend-app-builder`
- [vercel-labs/agent-skills](https://github.com/vercel-labs/agent-skills/tree/18e8440f8e9eebe072fe1617bf19af957e942a97) · MIT · `$web-design-guidelines`, `$vercel-react-best-practices`
- [Dammyjay93/interface-design](https://github.com/Dammyjay93/interface-design/tree/2f9be3206855bcb2d1d0af262c8bae25cba6658d) · MIT · `$interface-design`
- [emilkowalski/skills](https://github.com/emilkowalski/skills/tree/8660acef2380863cd8a6f40febd208e4f396d0d2) · MIT · `$animate`, `$animate-expo`, `$animation-performance`, `$animation-vocabulary`, `$apple-design`, `$ask-emil`, `$ask-sonner`, `$break-ui`, `$choreograph`, `$emil-design-eng`, `$find-animation-opportunities`, `$fix-layout-shift`, `$gestures`, `$improve-animations`, `$interrupt-ui`, `$learn-taste`, `$mobile-native`, `$pick-ui-library`, `$prototype`, `$remove-animations`, `$review-animations`, `$write-swift`
- [vercel-labs/skills](https://github.com/vercel-labs/skills/tree/5a6667828c196eb777dd1dc55189464b6f08a333) · MIT · `$find-skills`

## 적용 범위

Codex CLI 0.177.4 app-server skills/list 강제 갱신으로 프로젝트 경로의 enabled 46/46, 오류 0. 새 스킬은 agents/openai.yaml에서 암묵 호출을 끄고 설명을 한국어로 조정했다. 다음 턴부터 이름으로 요청한다. 표시되지 않으면 새 세션에서 확인하거나 SKILL.md를 직접 읽는다. 개별 디자인 결과물의 품질은 시험하지 않았다.

Build Web Apps 0.1.2에서 Frontend App Builder와 참조만 추출했다. React 중복과 결제·DB 도구를 피했다. Interface Design은 Claude 플러그인 대신 공식 스킬 문서를 사용한다. Taste 2.5.1은 references와 library를 포함하며 훅·게이트·샘플 실행 자산은 없다. Impeccable 4.13.8은 reference와 NOTICE를 포함하며 CLI 엔진, 라이브 브라우저와 하위 에이전트는 제외했다. 두 도구의 자동 검사 명령은 지원하지 않는다. UI UX Pro Max는 Codex 템플릿의 경로와 공용 검색 자료를 사용한다. Find Skills는 후보 탐색만 허용한다. 전역 설정, 앱 코드, 의존성, 운영 비용과 ADR은 그대로다.

## 검증

- npm run validate에서 중첩 파일의 해시·일반 파일 여부를 검사한다. Angular 폼 예시의 비밀값 오탐은 예시 필드를 displayName으로 바꿨다. React 문서 링크 3개를 rules로 연결했다. 검사 예외는 추가하지 않았다. Vercel 웹 지침 동봉본 SHA256은 원문과 일치한다.
- python3 -B .agents/skills/ui-ux-pro-max/scripts/search.py accessibility --domain ux -n 1 검색 1건. 외부 사용자 자료는 사용하지 않았다.
- 기존 개발 서버 포트 점유로 원본 npm run check가 Auth 시작에서 종료됐다. 임시 복사본의 demo-vocabulary 포트만 9099→9199, 8080→8180, 5002→5102, 5176→5276으로 대응 변경했다. npm run check 종료 코드 0. 단위·통합 12, 브라우저 13, Rules·계약 16, 로그인 브라우저 2로 43/43 통과. npm audit 0건. Firebase CLI는 향후 Java 25 필요성을 경고했다.
- 재개 시 git status -sb → scripts/knowledge.sh --check → npm run validate. 기본 포트가 비어 있을 때 npm run check. 외부 원문과 캐시는 그래프 입력에서 계속 제외한다.
