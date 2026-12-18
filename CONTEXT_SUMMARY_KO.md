# SinVocab 새 계정 이전 Context Summary

작성: 2026-12-18 KST · 목적: 새 ChatGPT/Codex 계정에서 프로젝트를 이어갈 때 업로드하거나 첫 메시지에 첨부

## 현재 프로젝트 상태

- 제품: SinVocab, 소수 승인 사용자용 개인·공동 영어 단어장. 운영 사이트는 [sinvocab.web.app](https://sinvocab.web.app).
- 소스 저장소: [Sin-28/vocabulary-web](https://github.com/Sin-28/vocabulary-web), Public. Firebase 프로젝트 ID는 `sinvocab`, Spark 무료 요금제를 유지한다.
- P10 정식 출시는 2026-12-15 완료(28/28). `PROJECT_STATE.json`의 마지막 검증 커밋은 `9914304b0c7f3d0abe0b07a944be315740f715e1`; 당시 `npm run check` 52/52, 운영 HTTPS 자산 9/9 통과. P11은 별도 요청 전 미착수.
- P10 기준 `ca782d1`은 GitHub `main`과 이전 작업 브랜치에 이미 반영되어 있다. 2026-12-18 계정 인계 체크포인트는 로컬 `codex/p10-account-handoff`에 커밋 `816518c`로 보존했다. 전체 브랜치 원격 push는 자동 승인 검토에서 거부되어 GitHub에는 아직 없다. 정확한 공개 범위 승인이 필요하다. 이 브랜치는 P10 기준에서 분기하며 후속 로그인 수정의 전체 검증이 끝나지 않아 `main`과 운영에 합치지 않는다.
- 체크포인트 브랜치에는 로그인 연결 복구(`src/Foundation.tsx`, `src/firebase.ts`), 보고·추적표·상태 문서, 검증/스킬 목록, `.agents/skills/` 아래 디자인 스킬과 `.agents/references/`가 포함된다. `CONTEXT_SUMMARY_KO.md` 및 `docs/reports/ACCOUNT_MIGRATION_CONTEXT_REPORT_KO.md`도 이 브랜치에서 이어갈 수 있다. 새 기기에서는 현재 로컬 체크아웃을 보안 경로로 복사해야 하며, 계정 전환 중 `reset --hard`, `clean`, 덮어쓰기 checkout을 하지 않는다.
- 로그인 연결 복구 후속은 로컬 코드에 반영되었지만, 격리 Emulator에서 전체 `npm run check`가 아직 통과하지 않았다. 기존 demo Emulator 포트 점유 때문에 Rules·세션 회귀 및 audit이 미실행이며, 운영 반영과 Safari 실기기 검증도 대기 중이다. 상세 증거는 [후속 보고](docs/reports/LOGIN_RECONNECT_FOLLOWUP_KO.md)에 있다.
- 현재 `scripts/knowledge.sh --check`는 156개 입력, 801 노드, 1,360 관계에서 PASS다. `npm run validate`도 통과했다. 2026-12-18 재검사는 `eslint .`가 5분 무출력 후 종료 코드 130으로 중단됐으며 나머지 전체 회귀 단계는 실행하지 않았다. 상세 결과는 [보고서](docs/reports/ACCOUNT_MIGRATION_CONTEXT_REPORT_KO.md)에 기록한다.

## 프로젝트 규칙과 제품 경계

- 한국어로 보고하고, 시작 시 `git status -sb`, `PROJECT_STATE.json`, `NEXT_TASKS_KO.md`, `ROADMAP.md`, `docs/project/PROJECT_BASELINE.md`, `docs/project/REQUIREMENTS_REGISTER.md`를 확인한다. 원문 `Web_Structure.txt`는 보존한다.
- 승인된 ADR·요구사항과 최신 사용자 결정이 스킬보다 우선한다. Spark 월 0원 유지, Blaze·결제·유료 의존 금지. 공개 정적 파일에 비밀이나 개인 데이터를 넣지 않는다.
- 실제 사용자 데이터는 테스트에 쓰지 않는다. 합성 데이터와 `demo-vocabulary`만 사용한다. 인증과 사용자 승인/역할을 분리하고 Rules는 기본 거부, 개인 기록은 UID별 격리한다.
- 읽기 전용 오프라인 신뢰 기간은 7일 미만이다. ADR-009에 따라 단어는 한 단어장에 소속하고 영어 단어·한국어 뜻·품사·영어 예문 네 필드만 쓴다.
- P04 이후 실제 기반 검증은 `npm run dev:firebase`와 demo Emulator에서 한다. `npm run dev`는 P03 합성 화면이다. P05 이후 실제 목록은 Workspace와 Library다.
- 운영 배포, 외부 push, Firebase 권한 변경, 결제 설정 변경은 별도 지시 없이 하지 않는다. P11은 범위 밖이므로 별도 요청 전 착수하지 않는다.

## 계정별 이전 방법

### ChatGPT 대화와 프로젝트 맥락

1. 새 계정이 단지 협업용이면 기존 ChatGPT Project의 **공유 기능**으로 초대 가능한지 확인한다. 공유는 접근 방식이지 계정 소유권 이전은 아니다.
2. 개인 계정 사이에는 대화/계정 완전 병합이 없다. 원 계정에서 **Settings → Data controls → Export**로 내보내기를 요청하고, 받은 ZIP을 안전하게 보관한다. `conversations.json`을 새 계정의 새 대화에 올리면 참고자료로 읽을 수 있지만 기존 채팅 목록이나 Project를 재생성하지 않는다. 구독, 설정, 메모리, GPT, 파일, 워크스페이스도 이전되지 않는다.
3. 새 계정에서 새 Project를 만들고 이 파일을 업로드한다. 이어서 아래 “새 계정 첫 메시지”를 사용한다. 이전 대화 내보내기에는 민감한 계정 정보가 있을 수 있으므로 필요한 대화만 선별하고 ZIP/JSON을 공개 저장소에 넣지 않는다.

공식 안내: [대화 내보내기](https://help.openai.com/en/articles/7260999-exporting-your-chatgpt-history-and-data), [계정 간 대화 참고자료 가져오기와 한계](https://help.openai.com/en/articles/9106926-transferring-conversations-from-1-chatgpt-account-to-another-chatgpt-account), [ChatGPT Projects 공유](https://help.openai.com/en/articles/10169521-projects-in-chatgpt).

### 코드와 GitHub

- 같은 컴퓨터라면 새 Codex 계정에서 **현재 로컬 폴더를 그대로** 열면 미커밋 변경도 유지된다. 다른 컴퓨터라면 저장소 전체와 작업 트리(미추적 파일 포함)를 신뢰할 수 있는 보안 경로로 복사한다. `.env`, 토큰, 서비스 계정 키, 사용자 데이터, 로그는 복사·업로드하지 않는다.
- GitHub에 있는 커밋만 필요하면 새 환경에서 저장소를 clone하고 `git status -sb`로 기준을 확인한다. 현재 미커밋 작업까지 이어가려면 clone만으로는 부족하다. 먼저 기존 컴퓨터의 작업 폴더를 보존한다.
- 저장소 소유자도 바꾸려면 GitHub 저장소의 **Settings → Danger Zone → Transfer**에서 새 사용자/조직을 지정하고 새 소유자가 초대를 수락한다. 이 저장소는 현재 Public이므로 공개 범위를 바꾸지 말고 확인한다. 이전 원격 URL redirect가 있더라도 로컬 `origin`은 새 주소로 갱신하고 push/fetch 권한을 확인한다. 이전 Git 커밋의 작성자 정보는 소유권 이전만으로 지워지지 않는다.
- 새 소유자 주소에 맞춰 `git remote set-url origin https://github.com/<NEW_OWNER>/vocabulary-web.git` 실행 후 `git remote -v`로 확인한다.
- 실제 transfer, visibility 변경, 원격 push는 별도 사용자 승인 후에만 수행한다. [GitHub 저장소 이전 공식 절차](https://docs.github.com/en/repositories/creating-and-managing-repositories/transferring-a-repository).

### Firebase / Google 계정

- ChatGPT 계정과 Google/Firebase 계정은 별개다. 기존 `sinvocab` 프로젝트를 계속 쓰려면 새 Google 계정을 Firebase Console의 **Project settings → Users and permissions**에서 프로젝트 멤버로 추가한다. 소유권을 새 계정으로 넘기는 경우에만 Owner 권한을 부여하고, 새 계정 로그인 후 프로젝트·Auth·Firestore·Hosting 관리가 되는지 확인한 다음 이전 계정을 정리한다.
- 새 Firebase 프로젝트를 만들 필요는 없다. 프로젝트 이전/새 프로젝트 생성은 데이터·Auth·Rules·색인·Hosting 구성이 달라질 수 있다. Firebase와 Google Cloud 권한·결제는 공유되므로 billing을 연결하지 않고 Spark를 유지한다.
- Firebase IAM 변경은 외부 권한 변경이므로 문서만으로 실행하지 않는다. [Firebase IAM 공식 안내](https://firebase.google.com/docs/projects/iam/overview), [Firebase와 Google Cloud의 프로젝트·결제 관계](https://firebase.google.com/docs/projects/learn-more).

## 새 계정 첫 메시지

```text
이 저장소는 SinVocab입니다. CONTEXT_SUMMARY_KO.md와 AGENTS.md를 먼저 읽고, 기존 로컬 변경을 보존한 채 이어서 작업하세요. 시작 시 git status -sb, 필수 상태·요구사항 문서와 scripts/knowledge.sh --check를 확인하세요. 지금 미결 작업은 로그인 연결 복구의 격리 demo Emulator 전체 검사입니다. 기존 에뮬레이터 데이터를 건드리지 않도록 포트와 실행 프로세스를 먼저 확인하세요. 운영 배포, 원격 push, Firebase 권한·결제 변경은 하지 마세요. P11은 별도 요청 전 시작하지 마세요.
```

## 재개 점검 순서

1. `git status -sb`와 `git diff`로 미커밋 변경을 확인하고 사용자 변경을 보존한다.
2. `scripts/knowledge.sh --check` → `npm run validate`.
3. demo Emulator 포트 충돌을 확인하고 기존 프로세스/데이터를 보존할 수 있는 격리 환경을 준비한 뒤 `npm run check`를 실행한다.
4. 실패는 재현 원인과 명령을 보고서·`NEXT_TASKS_KO.md`에 기록한다. 검사 통과 후에도 운영 반영은 별도 승인 대기다.

## 핵심 참고 파일

- [프로젝트 상태](PROJECT_STATE.json) · [다음 작업](NEXT_TASKS_KO.md) · [로드맵](ROADMAP.md)
- [제품 요구사항](docs/requirements/PRODUCT_SPEC_KO.md) · [요구사항 추적표](docs/project/REQUIREMENTS_TRACEABILITY.md) · [요구사항 등록부](docs/project/REQUIREMENTS_REGISTER.md)
- [HANDOFF_PROTOCOL](docs/project/HANDOFF_PROTOCOL.md) · [P11 인계](docs/project/P11_HANDOFF_KO.md) · [P10 출시 보고](docs/reports/P10_PRODUCTION_RELEASE_REPORT_KO.md)
- [무료 요금제 정책](docs/operations/FREE_TIER_POLICY.md) · [Graphify 운영 기록](docs/reports/GRAPHIFY.md)
