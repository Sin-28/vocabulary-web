# 사전 자동 입력 · D01 D02 W01 W02

2026-12-14 KST. [실증 결과](../reports/P02_VALIDATION_REPORT_KO.md), [공식 Free Dictionary](https://dictionaryapi.dev/), [Parse](https://www.mediawiki.org/wiki/API:Parsing_wikitext), [CORS](https://www.mediawiki.org/wiki/API:Cross-site_requests), [정책](https://www.mediawiki.org/wiki/Wikimedia_APIs/Access_policy), [호출 한도](https://www.mediawiki.org/wiki/Wikimedia_APIs/Rate_limits).

## 요청과 파싱

- FreeDictionaryAdapter는 GET https://api.dictionaryapi.dev/api/v2/entries/en/ 뒤에 encodeURIComponent(term)을 붙인다. 공개 무료 무키. JSON 배열의 word, meanings[].partOfSpeech/definitions[].example, license, sourceUrls를 구분한다. 미등재는 HTTP 404. 정량 한도·갱신 주기·SLA 보장은 확인되지 않았다. 브라우저 기본 UA를 사용한다.
- KoreanWiktionaryAdapter와 EnglishWiktionaryAdapter는 각각 https://ko.wiktionary.org/w/api.php 와 https://en.wiktionary.org/w/api.php 에 GET action=parse, page=원문, redirects=1, format=json, formatversion=2, prop=text|revid, origin=*를 URLSearchParams로 인코딩한다. 무키·비로그인, credentials omit, Api-User-Agent에 프로젝트명·버전·공개 저장소 주소. IP와 식별 상태에 따라 한도가 달라지므로 고정 처리량을 보장하지 않는다. 오류는 HTTP 성공이어도 error.code=missingtitle 등을 확인한다. 제목 정규화·넘겨주기 후 최종 title과 revid를 출처에 남긴다. 원문 혼합 대소문자는 자동 소문자 변환하지 않는다.
- Action API parse는 템플릿을 확장하지만 구조화된 뜻 API는 아니다. REST 페이지 HTML은 절 선택이 어렵고 원시 wikitext는 템플릿 확장이 필요하다. PoC는 한 요청의 HTML을 비활성 template에 격리하고 h2 영어 또는 English부터 다음 언어 전까지만 조사한다. 큰 문서는 sections 조회 후 같은 revision의 section만 parse하는 대안을 비교한다. 요청 횟수와 개정 경합이 늘어난다. 사이트 화면 스크래핑은 제외한다.
- 본문 그대로 출력하지 않는다. ol 직계 li 중 ul/dd 하위는 제외하고 한국어판은 첫 줄 한글 존재를 후보로만 집계한다. 뜻 순서·개수나 의미 정합성을 보장하지 않는다. 품사 제목, 용례 클래스는 구조 신호다. 예문 인용의 권리·문맥은 별도 확인한다. 갱신은 사용자 재조회에서만 제안하고 저장 단어를 덮어쓰지 않는다.

## 권리 행렬

[Wikimedia 약관 §7](https://foundation.wikimedia.org/wiki/Policy:Terms_of_Use), [Commons 재사용](https://commons.wikimedia.org/wiki/Commons:Reusing_content_outside_Wikimedia), [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/), [4.0](https://creativecommons.org/licenses/by-sa/4.0/)을 기준으로 한 보수적 설계다. API 접근 허용과 개별 저작물 이용 허용을 분리한다.

| 내용        | Free Dictionary       | 한국어판          | 영어판               | 허용 범위                                     |
| ----------- | --------------------- | ----------------- | -------------------- | --------------------------------------------- |
| 영어 표제어 | 응답과 대조           | 문서 제목         | 문서 제목            | 입력 원문 보존, 외부 복사 시 아래 텍스트 조건 |
| 한국어 뜻   | 영어 정의로 대체 금지 | 본문 텍스트       | 명시된 한국어 번역만 | 검증된 텍스트 조건                            |
| 영어 정의   | 일시 비교             | 일시 비교         | 일시 비교            | 영속 저장 제외                                |
| 품사        | entry 표시 확인       | 본문              | 본문                 | 검증된 텍스트 조건                            |
| 영어 예문   | 인용 권리 확인        | 각 인용 확인      | 각 인용 확인         | 별도 출전 불명은 저장·공유 제외               |
| 원문 정보   | sourceUrls와 라이선스 | 문서·판·기여 이력 | 같음                 | 표시·검증 목적으로 유지                       |
| 사용자 편집 | 원출처 유지           | 동일              | 동일                 | 변경 표시, 독립 작성 필드는 구분              |

Free API apple 응답은 CC BY-SA 3.0을 표시했으나 소프트웨어 라이선스와 별개이고 원문 판·재허가와 개별 인용 권리는 자동 입증되지 않는다. 양 Wiktionary 기여 텍스트는 일반적으로 CC BY-SA 4.0이며 수입 자료·별도 고지 우선이다. 해당 권리와 호환성을 확인한 경우만 상업·비상업 복제(캐시와 Firebase 저장 포함), 수정, 공동 공유, 재배포를 검토한다. 각 필드에 공급원·제목·원문 판 링크·저자 또는 기여 이력·라이선스 버전과 링크·변경 여부를 결합해 후보, 상세, 공동 열람 및 오프라인에도 표시한다. 개작물 공유 시 해당 버전이 허용하는 동일조건을 적용한다. 독립 작성 부분과 섞어 전체 단어장의 라이선스를 일괄 단정하지 않는다. 불명확하거나 표시를 유지할 수 없으면 해당 필드는 제외하고 직접 작성한다. 자동 재허가 판단이나 원본 응답 보관은 하지 않는다.

## 처리 계약

1. 단어 추가 화면에서 검색 클릭·Enter만 허용한다. 공백뿐인 값·과도한 길이는 전송 전에 거부하고 원문과 NFC 키를 분리한다. 검색 서비스와 기존 단어 편집은 이 경로에 들어오지 않는다.
2. 같은 진행 키는 공유하고 새 키는 이전 AbortController를 취소한다. 요청 세대가 다른 결과는 버린다. 세 공급원을 allSettled, 개별 9초 제한, 자동 재시도 0회로 처리한다. 429는 Retry-After 이상 중지, 없으면 수동 재개. CORS·네트워크·파싱 실패는 공급원 단위로 분리한다.
3. 영어 표현, 한국어 뜻, 품사, 영어 예문만 후보로 추출한다. 의미 순서만으로 결합하지 않는다. 같은 뜻 안에서만 동일 예문을 묶고 출처를 보존한다. 사용자 검토와 권리 확인 후 저장한다. 장애 시 수동 등록을 유지한다.

## P06 적용 범위

[통합 명세 §2](../project/RELEASE_P05_P10_KO.txt)에 따라 별도 페이지와 신규 입력에서 호출한다. [Free Dictionary](https://dictionaryapi.dev/) 응답의 품사·예문은 일시 참고 전용이며 선택과 저장에서 제외한다. [MediaWiki parse](https://www.mediawiki.org/wiki/API:Parsing_wikitext)에서 영어 절의 한국어판 뜻·표지된 용례와 영어판의 명시적 한국어 번역 후보만 분리한다. 원문 인용과 별도 작가가 표시된 예문을 제외한다. 같은 뜻의 선택 묶음에 origin으로 언어판과 판 번호를 남기고 편집·복사 시 유지한다. 원문 판과 기여자 이력 링크, 편집 표시와 [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)을 함께 표시한다. 별도 권리 고지가 있는 내용은 사용하지 않는다. 외부 결과 자동 저장 금지. 한 화면에서 성공한 위키 결과만 60초, 최대 12건 메모리에 재사용한다. 세 요청은 각각 실패를 결과로 바꾼다.
