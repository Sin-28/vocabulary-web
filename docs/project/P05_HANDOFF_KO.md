> P05 이후 단어·사전·권한 경로는 [ADR-009](../decisions/ADR-009.md)와 [현행 모델](../architecture/MODEL.md)이 대체한다. 해당 부분은 과거 기록이다.

# P05 Vocabulary & Data Management 입력

소유자의 P05 Master Prompt를 받은 뒤 시작한다. 기존 디자인은 검토 대기다. [P04 검증](../reports/P04_VALIDATION_REPORT_KO.md)과 [실행](../../README.md)을 확인한다.

1. `src/main.tsx`의 분기, `Foundation.tsx` 셸과 `firebase.ts`의 인증 세대·승인·관리자 상태를 유지한다. P03 Prototype의 Workspace 목록·상세와 Editor의 입력 폼을 컴포넌트로 분리해 주입한다. 동기 memory, 가짜 계정·역할·Provider를 연결하지 않는다.
2. [모델과 Rules 허용표](../architecture/MODEL.md)에 따라 model.ts의 Locator·RecordOf·Reader, repository.ts의 read·page·converter·settings 트랜잭션을 재사용한다. 키는 문서 경로에 남긴다. 영역과 회원을 서버에서 확인하고 permitted에 실제 Role을 전달한다. 관리자와 영역 소유자를 구분한다. 활성 화면에서 강등과 철회를 관찰하고 폐기 시 구독을 닫는다.
3. 개인 공간과 공동 공간의 발견 경로·생성 권한부터 설계한다. 같은 영역은 wid를 재사용하고 다른 영역은 검토 후 새 키로 독립 복사한다. searchKey 중복 경고는 독립 생성을 막지 않는다. 뜻별 예문 하나와 IPA, 출처를 보존하고 메모·star·tags는 users 아래에서만 갱신한다.
4. 현재 Rules는 생성·삭제와 복합 변경을 닫았다. 먼저 Emulator에서 뜻 배열 검증, 첫 참조와 계수의 양방향 getAfter, 마지막 연결 해제와 tombstone, 이동 원자성, 동시 편집 rev 충돌, 잘못된 소유권·영역 거부를 증명한 뒤 열어야 한다. 부모 삭제로 자식이 지워지지 않는다. 긴 본문 인덱스 면제와 실제 읽기 예산을 재점검한다.
5. cache.ts의 accountCache는 신뢰 여부가 없으면 기록하지 않는다. 서버 권한 검증과 UID 폐기 경계를 유지한다. 로그인 유지 선택으로 오프라인 단어 저장을 켜지 않는다. 동기화 P08, 사전 P06, 관리자 UI P07을 선행하지 않는다.

재개 명령은 `git status -sb`, `scripts/knowledge.sh --check`, `npm run validate`, `npm run check`다. 운영 설정·실기기 검증과 디자인 승인 상태는 보고서를 따른다.
