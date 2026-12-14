# R05 · Graphify 운영 및 검증

2026-12-14 KST · P02 완료 이후 개발 지원. 전역 Codex 스킬 graphify와 graphifyy 0.9.129를 확인했다. 프로젝트 스킬 잠금과 npm 의존성은 유지한다. 이 환경의 실행기는 graphify 실행 파일의 절대 Python shebang을 사용한다. 다른 설치 방식이나 버전에서는 먼저 `graphify --version`, `graphify --help`와 Python API 호환성을 확인한다.

## 재현

1. 루트에서 `scripts/knowledge.sh --check`로 입력 해시, 출력 3종과 노드·관계를 검사한다. 새 경로는 Git 상태에서 확인하고 공개 가능한 자료만 scripts/knowledge.inputs에 한 줄씩 추가한다. 삭제·이동은 목록과 scripts/knowledge.py의 수동 관계도 수정한다. 제외할 새 자료는 목록에 넣지 않고 제외 기준에 기록한다.
2. 최초 또는 변경 후 `scripts/knowledge.sh`를 실행한다. Graphify의 extract 캐시로 파싱을 재사용하고 전체 관계와 군집을 다시 계산한다. 손상 또는 대규모 변경 시 `scripts/knowledge.sh --full`로 모든 파싱을 갱신한다. 실패하면 원인을 기록하고 기존 결과를 최신으로 간주하지 않는다.
3. `scripts/knowledge.sh --check` 후 `graphify path "App()" "phaseLabel()"`의 calls와 src/App.tsx를 대조한다. `graphify explain "P02.md"`로 설계 주변을 좁힌다. graphify-out/graph.html은 로컬 열람용이다.

## 경계와 근거

Graphify 스킬의 Python 추출·빌드·군집·내보내기 API를 사용한다. 위 셸 옵션과 sinvocab.json 해시 검사는 프로젝트 전용이다. CLI의 코드 중심 update만으로는 문서와 검토 관계를 유지할 수 없다. 외부 모델 호출 없이 Markdown 제목·링크와 코드 구조를 추출하며 주제와 파일 간 수동 연결은 INFERRED로 표시한다. 본문 전체의 의미나 동적 호출을 보장하지 않는다. Rules와 일부 설정은 파일 단위로만 연결된다.

- React는 main → App → phaseLabel 실행 화면이다. firestore.rules는 기본 거부이며 승인·역할·개인 메모 검증은 poc/model.rules 전용이다.
- ADR-002의 영역 간 독립 복사와 ADR-004의 제안 모델, 사전 조회 후 검토, 신뢰 기기 7일 읽기 전용과 IndexedDB 동기화는 설계다. poc는 부분 실험이다. 학습·복습과 개인 기록 구현은 보류다.
- GitHub Actions는 수동 검사이며 Firebase Hosting은 dist를 사용한다. 그래프는 빌드·배포하지 않는다.

추적 대상은 지침, 입력 목록, 실행기와 이 기록이다. graphify-out 전체와 캐시는 로컬 전용이다. 환경·인증 파일, 개인 경로가 포함될 수 있는 환경 보고서, 원시 표본·어휘 목록, 의존성·잠금·중복 프롬프트·스킬 사본·로그·빌드 결과를 입력에서 제외한다. 패턴 검사는 보조 수단이므로 새 입력과 기존 문서의 개인정보를 직접 검토한다.

## 검증

전체 생성 및 캐시 재실행, 해시 검사, 호출 경로와 원본 대조를 수행했다. 일반 회귀 명령은 `npm run check`다. 공개 사전 실호출과 원격 배포는 범위 밖이다.

2026-12-14 검증 결과 · 동일 입력의 임시 Git 복제본에서 최초 생성, 보고서 변조 감지 및 전체 복구 통과. iCloud 파일 지연과 샌드박스의 포트 4173 EPERM(종료 1)으로 복제본에서 포트 허용 후 npm run check 통과(종료 0). 단위·렌더 6건, Chromium 2건, 에뮬레이터 5건 통과, npm audit 취약점 0건.

P03 개발 모드 경로는 main → Prototype → Workspace다. 기존 App 경로는 빌드 회귀용이다. 검토용 PNG는 코드·문서 입력에서 제외한다. iCloud AST 캐시 오프로드로 증분 읽기가 지연되면 기존 AST 캐시를 별도 보관한 후 전체 재생성한다.
