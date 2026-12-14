# 데이터 사전과 접근 경계 · C01 C03 C04 R01 R04 W01–05

## 관계 및 소유권

```mermaid
erDiagram
 User ||--|| Approval : has
 User ||--o{ Membership : joins
 Space ||--o{ Membership : grants
 Space ||--o{ Deck : owns
 Space ||--o{ Word : owns
 Deck ||--o{ Ref : includes
 Word ||--o{ Ref : reused
 Word ||--|{ Sense : contains
 Sense ||--o| Example : illustrates
 Word ||--o{ Pronunciation : sounds
 Word ||--o{ Provenance : credits
 User ||--o{ Personal : annotates
 Word ||--o{ Personal : marked
 User ||--o{ Tag : defines
 Personal }o--o{ Tag : labels
```

하나의 권한 영역은 한 사용자의 개인 목록 전체 또는 한 공동 단어장이다. 공동 목록 간 현재 멤버가 같아도 나중에 철회가 갈리므로 다른 영역이다. 개인 저장소만 두면 공동 편집권을 분리하기 어렵고 전역 단어는 경로만으로 독자를 제한하기 어렵다. 단어장 안에 단어를 복제하면 동시 수정과 수정 전파 비용이 늘고 한 배열로 모으면 문서 경합과 크기 제한에 걸린다. 영역 아래 단어와 가벼운 참조를 둔다. 이름·뜻 복제 없이 화면에서 조인한다. 공개 역방향 소속 목록은 두지 않는다.

## 물리 경로와 권한

S는 spaces/{sid}, U는 users/{uid}. 무작위 불변 ID, 참조 ID는 같은 S의 wid, membership은 uid, 개인 정보 키는 U/spaces/{sid}/notes/{wid}. 외부 입력으로 임의 문서 경로를 해석하지 않는다. 아래 g/l/c/u/d는 get/list/create/update/delete다. 모든 미기재 작업은 거부한다. 승인 전 예외는 본인 승인 조회와 최초 신청뿐이다. 승인 관리자도 별도 멤버십 없이는 자료에 접근하지 못한다.

| 경로                       | g/l                   | c/u/d                                        | 수명·소유                                          |
| -------------------------- | --------------------- | -------------------------------------------- | -------------------------------------------------- |
| admins/{uid}               | 본인 g                | 콘솔만                                       | 서비스 소유자 지정                                 |
| requests/{uid}             | 본인 g, 관리자 g/l    | 미결 없는 본인 c, 관리자 u                   | 거절도 기록, 스스로 재승인 금지                    |
| approvals/{uid}            | 본인 g, 관리자 g/l    | 관리자 타인 c/u                              | active 대신 approved, suspended, rejected, revoked |
| U                          | 본인 g                | 본인 c/u                                     | 설정, 권한 필드 금지                               |
| S                          | 소유자·회원 g         | 본인 소유 c, 소유자 u                        | owner 불변, 개인은 owner만                         |
| S/members/{uid}            | 본인 g, 소유자 g/l    | 수락 시 본인 c, 소유자 u                     | 철회 표시, owner 역할 쓰기 불가                    |
| S/invites/{uid}            | 대상 g, 소유자 g/l    | 소유자 c/u, 대상 수락 u                      | 만료·취소·재사용 차단                              |
| S/decks/{did}              | 영역 g/l              | 소유자 c/u                                   | 공동 1개, 개인 평면 N개, 삭제는 상태 변경          |
| S/words/{wid} 및 내장 출처 | 영역 g/l              | 소유자·Editor c/u, 원본 삭제 표시는 소유자만 | 이름 변경과 독립, Viewer 읽기                      |
| S/decks/{did}/refs/{wid}   | 영역 g/l              | 소유자·Editor c/u                            | 같은 영역 활성 대상만, 해제 표시                   |
| U/tags/{tid}               | 본인 g/l              | 본인 c/u/d                                   | 전체 개인 분류, 삭제된 ID 무시 후 정리             |
| U/spaces/{sid}/notes/{wid} | 본인 및 해당 영역 g/l | 동일 조건 c/u/d                              | Viewer도 본인만, 타인·공동 관리자 접근 금지        |

서비스 초대 목록 탐색은 대상 uid 조건이 포함된 collection group invites 쿼리 후보, 수락 후 U 아래 본인만 읽는 영역 포인터를 함께 쓴다. 포인터는 권한 근거가 아니다. 실제 구현 전 collection group 전용 Rules와 색인·거부 테스트 필요. 본문은 S의 고정 하위 컬렉션만 limit 200, updatedAt·문서 키 오름차순. [Rules는 결과 필터가 아니다](https://firebase.google.com/docs/firestore/security/rules-query). 접근 불가와 없는 개인 자료 모두 동일 오류로 표시하며 전역 존재 검사 API를 두지 않는다.

## 필드 계약

필수는 기본값·null 없음. ?는 미제공 시 키 생략, 빈 문자열은 선택값으로 저장하지 않는다. 크기는 UTF-8 일반값의 설계 추정이며 경로·색인 별도다. 독자와 작성자·수명은 위 경로를 상속한다. 단일 색인은 변경 조회 updatedAt과 초대 targetUid 위주로 유지하고 긴 문자열·배열·출처는 면제한다. 복합 색인은 대상+상태로 초대를 조회할 때만 추가한다.

| 문서           | 필드·형식·기본값·검증                                                                                                              | 예상 바이트 |
| -------------- | ---------------------------------------------------------------------------------------------------------------------------------- | ----------- |
| 변경 문서 공통 | rev int 1부터 +1, updatedAt timestamp=request.time, deleted bool 기본 false, createdAt timestamp 최초 서버 시각 불변               | 60–120      |
| 관리·승인·요청 | 관리자 enabled bool, 신청 pending 고정, 승인 state enum, decidedAt? timestamp 서버                                                 | 40–150      |
| 사용자         | locale string ko 기본, 신뢰 기기 여부는 로컬 전용                                                                                  | 30–100      |
| 영역           | owner uid string 본인, shared bool 불변, epoch int 1부터                                                                           | 80–190      |
| 회원·초대      | role editor/viewer 또는 회원 revoked, 초대 targetUid string 경로 일치, expiresAt timestamp 미래, status pending/accepted/cancelled | 80–220      |
| 단어장         | name string trim 1–80 제안, 단어 수는 활성 refs 로컬 집계                                                                          | 100–350     |
| 단어           | term string 1–120 제안, senses list 1+, pronunciations? list, sources? list, refCount int ≥0                                       | 300–4000    |
| 뜻             | id string 불변, ko string 한글 뜻 필수, pos? string, example? map(en 필수 string, translation? string)                             | 50–900      |
| 발음           | id string, ipa string, region? string, sourceId? string                                                                            | 50–500      |
| 출처           | id·fieldPath·provider·url·license·licenseUrl·credit string, revision? string, changed bool 기본 false, fetchedAt timestamp         | 150–700     |
| 연결           | addedAt timestamp 매 추가 시 서버 기록, 대상은 경로로만 결정                                                                       | 80–140      |
| 개인           | memo? string, tags? list 고유 tid, star bool 기본 false                                                                            | 50–1000     |
| 태그           | name string 공백 제외 1자 이상, 이름 중복 경고                                                                                     | 40–150      |

예시 JSON은 Timestamp를 ISO로 표기한다. 제품 쓰기는 serverTimestamp, 캐시 시간만 단말 시각이다.

```json
{
  "spaces/home/words/w1": {
    "term": "sample",
    "senses": [
      {
        "id": "a",
        "ko": "표본",
        "pos": "noun",
        "example": { "en": "A sample." }
      },
      { "id": "b", "ko": "견본" }
    ],
    "refCount": 1,
    "rev": 1,
    "deleted": false,
    "createdAt": "2026-12-13T00:00:00Z",
    "updatedAt": "2026-12-13T00:00:00Z"
  },
  "spaces/home/decks/d1/refs/w1": {
    "addedAt": "2026-12-14T00:00:00Z",
    "createdAt": "2026-12-14T00:00:00Z",
    "updatedAt": "2026-12-14T00:00:00Z",
    "deleted": false,
    "rev": 1
  }
}
```

내장 뜻은 한 번에 읽고 원자 수정 가능하지만 Rules에서 임의 길이 배열 요소의 일괄 검증은 어렵다. P05 전 제한된 위치별 검증 또는 뜻별 하위 문서와 getAfter 원자 생성 비교가 필요하다. 후자는 2뜻이면 추가 2 reads/word와 삭제 관리가 필요하다. [Firestore 제한](https://firebase.google.com/docs/firestore/quotas)은 문서 1 MiB, 색인 항목 4만/문서, 요청 10 MiB, 트랜잭션 270초·유휴 60초, 필드 변환 500/문서다. 긴 본문은 사전에 크기 경고하고 임의 절단 금지. [Rules 조회](https://firebase.google.com/docs/firestore/security/rules-conditions)는 단일·쿼리 10, 다중·트랜잭션·배치 전체 20 및 각 작업 10이다. 승인·영역·회원 3, 연결에 단어장·단어 2 추가. 세 작업 이동은 5+5+3=13 예상, getAfter와 역검증 추가 시 다시 계측한다.

## 생명주기와 보안 경계

- Google 인증 전 잠금. 최초 운영자는 콘솔에서 검증된 소유자 UID로 admins와 approval을 수동 생성한다. 최초 로그인 승자 방식·관리 키 배포 금지. 인증 직후 미승인은 자기 요청만 가능하다. 관리자는 본인 제외 신청을 결정하고 정지·철회한다. 토큰 만료·전환 및 복귀는 [재검증 순서](P02.md)를 따른다.
- 소유자는 승인된 UID에 역할과 기한을 지정한다. 수락 트랜잭션은 양측 승인, 대상 일치, 서버 시각, pending 및 승인된 역할을 확인하고 초대 소비와 membership 생성을 결합한다. 취소·만료·다른 UID는 거부한다. 소유자 탈퇴는 보류하고 임의 이전 금지. Viewer 강등은 즉시 서버 쓰기 거부.
- 새 동철자 생성은 별도 wid와 첫 연결, 재사용은 같은 wid에 연결만 추가한다. 해제는 한 연결만, 이동은 대상 생성과 출발 해제를 같은 트랜잭션에서 처리한다. 동일 경로 요청은 중복 계수하지 않는다. 일반 편집은 같은 영역 모든 연결에 반영한다.
- 삭제 설계는 연결 변동마다 단어 rev, refCount와 바뀐 경로를 함께 검증하는 getAfter 쌍방 검사다. 0개는 소유자 복구 대기, 재연결 가능. 타 참조가 있으면 삭제 거부. 단어장 삭제는 닫기→연결별 작은 트랜잭션→잔여 검사→삭제 표시 순으로 중단 후 이어간다. 부모 삭제가 자식을 지운다고 가정하지 않는다. 불일치 시 자동 삭제 중단, 소유자가 합성 검증을 거친 복구 절차로 재집계한다.
- PoC는 콘솔 시드, first/second 두 뜻, 메모와 단일 태그, 물리 연결 해제, 원본 삭제 전면 금지로 제한한다. 운영용 초대·집계·삭제·복구 Rules가 아니다. 단어 복제와 공유 전파는 [ADR-002](../decisions/ADR-002.md) 참조. 학습 데이터는 생성하지 않는다.

## P04 실제 허용 범위 · R01 R04 C03 W04 W05

위 표는 장기 설계다. P04의 실제 허용 목록은 firestore.rules가 결정한다. 그 외 작업과 모든 삭제는 거부한다.

- 본인 approvals와 requests 단건 읽기, 승인 결정이 없는 본인의 pending 신청 생성만 허용한다. 서비스 소유자가 콘솔에서 신원을 대조한 UID에 approvals.state=approved와 admins.enabled=true를 별도 지정한다. 최초 로그인 자동 지정과 클라이언트 승인 쓰기는 금지한다. 서비스 관리자는 자료 열람 특권이 없다.
- 승인 사용자만 본인 admins·users 단건 읽기, users 설정 생성·갱신이 가능하다. locale ko/en, theme light/dark와 공통 버전 필드를 쓴다. 본인 tags는 단건 및 제한 목록, notes는 본인·영역 권한·활성 단어가 모두 필요하며 단건만 허용한다.
- 활성 영역은 승인된 소유자 또는 shared의 활성 editor/viewer만 읽는다. 본인 membership, 영역, 양 끝이 활성인 refs는 단건, decks와 words는 단건과 제한 목록을 허용한다. 소유자의 이름 수정과 소유자·editor의 출처 없는 단어 표제어 수정만 서버 시각 및 rev + 1로 허용한다. 배열·출처·참조·개인 부가정보 변경은 닫혀 있다. 교차 영역은 경로 자체가 독립적이다.
- model.ts의 strict 스키마가 필드 계약이다. 임의 경로·추가 필드·이전 형식·Timestamp 이외의 시간은 오류로 격리한다. UTF-8 JSON 128 KiB 상한은 앱의 보수적 제한이다. 정밀 커서는 Timestamp 원본을 쓰고 도메인은 밀리초를 쓴다. 정규화 키는 검색용으로만 계산한다. 원본 삭제와 이동은 ADR-004의 양방향 검증을 실증할 때까지 금지한다.
