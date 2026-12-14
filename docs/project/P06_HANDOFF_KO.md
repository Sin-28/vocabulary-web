# P06 Dictionary Automation & Search 인계

통합 실행 지시 수신. 아래는 착수 시점 기준이다. [현재 모델](../architecture/MODEL.md) · [세 공급원과 권리](../architecture/DICTIONARY.md) · [검증 및 위험](../reports/P05_VALIDATION_REPORT_KO.md).

1. src/Editor.tsx의 신규 save에서만 검색 버튼·Enter를 연결한다. 영어 표현과 뜻마다 ko, pos, example만 투영한다. 어댑터 세 개는 병렬, 실패 시 수동 입력. 후보 확인만으로 쓰지 않는다.
2. 현재는 직접 작성만 허용한다. 필드별 출처·판·저자·재사용 조건·변경 표시 보존을 먼저 설계하고 model.ts, Rules, 이동·독립 복사와 표시를 함께 검증한다. 권리가 모호한 후보를 저장하지 않는다.
3. Workspace는 승인 후 Library.watch로 접근 가능한 목록을 확인한다. library.ts의 page는 단일 소속과 문서 ID 커서, searchKey 일치 시 최대 두 후보를 사용한다. 전체 목록과 선택 목록은 행을 공유한다. UI에서 경로를 직접 만들지 않는다.
4. 부분 검색·소속 필터·createdAt 정렬은 현재 ID 순 페이지와 구분한다. 허가 목록별 읽기, 복합 색인, 다수 소형 목록의 비용과 철회 중 검색 격리를 검사한다. 오프라인 변경 큐 금지. P07 공동 관리와 P08 동기화는 별도 범위다.

재개는 git status -sb, scripts/knowledge.sh --check, npm run validate, npm run check 순이다. DESIGN_REVIEW_PENDING 유지.

P05 완료 기준은 코드 9c70b63, npm run check 43/43 PASS다. Vitest 12, 화면·성능 13, Rules·계약 16, 세션 2다. 운영 측정과 실기기·Firefox·WebKit 검증은 미실시다.
