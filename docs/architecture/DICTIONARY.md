# 사전 자동 입력 · D01 D02 W01 W02

2026-12-14 KST. [실증 결과](../reports/P02_VALIDATION_REPORT_KO.md), [공식 Free Dictionary](https://dictionaryapi.dev/), [Parse](https://www.mediawiki.org/wiki/API:Parsing_wikitext), [CORS](https://www.mediawiki.org/wiki/API:Cross-site_requests), [정책](https://www.mediawiki.org/wiki/Wikimedia_APIs/Access_policy), [호출 한도](https://www.mediawiki.org/wiki/Wikimedia_APIs/Rate_limits).

## 요청과 파싱

- FreeDictionaryAdapter는 GET https://api.dictionaryapi.dev/api/v2/entries/en/ 뒤에 encodeURIComponent(term)을 붙인다. 공개 무료 무키. JSON 배열의 word, phonetics[].text/audio/license, meanings[].partOfSpeech/definitions[].definition/example, license, sourceUrls를 구분한다. 미등재는 HTTP 404. 정량 한도·갱신 주기·SLA 보장은 확인되지 않았다. 브라우저 기본 UA를 사용한다.
- KoreanWiktionaryAdapter와 EnglishWiktionaryAdapter는 각각 https://ko.wiktionary.org/w/api.php 와 https://en.wiktionary.org/w/api.php 에 GET action=parse, page=원문, redirects=1, format=json, formatversion=2, prop=text|revid, origin=*를 URLSearchParams로 인코딩한다. 무키·비로그인, credentials omit, Api-User-Agent에 프로젝트명·버전·공개 저장소 주소. IP와 식별 상태에 따라 한도가 달라지므로 고정 처리량을 보장하지 않는다. 오류는 HTTP 성공이어도 error.code=missingtitle 등을 확인한다. 제목 정규화·넘겨주기 후 최종 title과 revid를 출처에 남긴다. 원문 혼합 대소문자는 자동 소문자 변환하지 않는다.
- Action API parse는 템플릿을 확장하지만 구조화된 뜻 API는 아니다. REST 페이지 HTML은 절 선택이 어렵고 원시 wikitext는 템플릿 확장이 필요하다. PoC는 한 요청의 HTML을 비활성 template에 격리하고 h2 영어 또는 English부터 다음 언어 전까지만 조사한다. 큰 문서는 sections 조회 후 같은 revision의 section만 parse하는 대안을 비교한다. 요청 횟수와 개정 경합이 늘어난다. 사이트 화면 스크래핑은 제외한다.
- 본문 그대로 출력하지 않는다. ol 직계 li 중 ul/dd 하위는 제외하고 한국어판은 첫 줄 한글 존재를 후보로만 집계한다. 영어판 정의는 임시 비교용이다. 뜻 순서·개수나 의미 정합성을 보장하지 않는다. 품사 제목, .IPA의 슬래시 표기, 용례 클래스, audio 요소는 구조 신호다. 예문 인용의 권리·문맥, 한국어 번역의 명시적 대응은 별도 확인한다. 갱신은 사용자 재조회에서만 제안하고 저장 단어를 덮어쓰지 않는다.

## 권리 행렬

[Wikimedia 약관 §7](https://foundation.wikimedia.org/wiki/Policy:Terms_of_Use), [Commons 재사용](https://commons.wikimedia.org/wiki/Commons:Reusing_content_outside_Wikimedia), [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/), [4.0](https://creativecommons.org/licenses/by-sa/4.0/)을 기준으로 한 보수적 설계다. API 접근 허용과 개별 저작물 이용 허용을 분리한다.

| 내용                       | Free Dictionary       | 한국어판           | 영어판               | 허용 범위                                            |
| -------------------------- | --------------------- | ------------------ | -------------------- | ---------------------------------------------------- |
| 영어 표제어                | 응답과 대조           | 문서 제목          | 문서 제목            | 입력 원문 보존, 외부 복사 시 아래 텍스트 조건        |
| 한국어 뜻                  | 영어 정의로 대체 금지 | 본문 텍스트        | 명시된 한국어 번역만 | 검증된 텍스트 조건                                   |
| 영어 정의                  | 일시 비교             | 일시 비교          | 일시 비교            | 영속 저장 제외                                       |
| 품사·IPA                   | entry 표시 확인       | 본문               | 본문                 | 검증된 텍스트 조건                                   |
| 영어 예문·대응 한국어 번역 | 인용 권리 확인        | 각 인용 확인       | 각 인용 확인         | 별도 출전 불명은 저장·공유 제외                      |
| 음성 파일                  | phonetic 개별 표시    | Commons 파일별     | Commons 파일별       | 기본 복제·캐시·재배포 금지                           |
| 음성 URL                   | 실패 링크 제외        | 허용된 직접 링크만 | 같음                 | 호스트 정책·파일 페이지 확인 후 참조, 불명 시 비활성 |
| 원문 정보                  | sourceUrls와 라이선스 | 문서·판·기여 이력  | 같음                 | 표시·검증 목적으로 유지                              |
| 사용자 편집                | 원출처 유지           | 동일               | 동일                 | 변경 표시, 독립 작성 필드는 구분                     |

Free API apple 응답은 CC BY-SA 3.0을 표시했으나 소프트웨어 라이선스와 별개이고 원문 판·재허가와 개별 인용 권리는 자동 입증되지 않는다. 양 Wiktionary 기여 텍스트는 일반적으로 CC BY-SA 4.0이며 수입 자료·별도 고지 우선이다. 해당 권리와 호환성을 확인한 경우만 상업·비상업 복제(캐시와 Firebase 저장 포함), 수정, 공동 공유, 재배포를 검토한다. 각 필드에 공급원·제목·원문 판 링크·저자 또는 기여 이력·라이선스 버전과 링크·변경 여부를 결합해 후보, 상세, 공동 열람 및 오프라인에도 표시한다. 개작물 공유 시 해당 버전이 허용하는 동일조건을 적용한다. 독립 작성 부분과 섞어 전체 단어장의 라이선스를 일괄 단정하지 않는다. 불명확하거나 표시를 유지할 수 없으면 해당 필드는 제외하고 직접 작성한다. 자동 재허가 판단이나 원본 응답 보관은 하지 않는다.

## 처리 계약

1. 단어 추가 화면에서 검색 클릭·Enter만 허용한다. 공백뿐인 값·과도한 길이는 전송 전에 거부하고 원문과 NFC 키를 분리한다. 검색 서비스와 기존 단어 편집은 이 경로에 들어오지 않는다.
2. 같은 진행 키는 공유하고 새 키는 이전 AbortController를 취소한다. 요청 세대가 다른 결과는 버린다. 세 공급원을 allSettled, 개별 9초 제한, 자동 재시도 0회로 처리한다. 429는 Retry-After 이상 중지, 없으면 수동 재개. CORS·네트워크·파싱 실패는 공급원 단위로 분리한다.
3. 어댑터는 원본에서 언어·표제어·판·어원·품사·발음·뜻 ID·예문 쌍·출처를 추출한다. Normalizer는 원문을 유지하면서 비교 키와 누락 상태를 만든다. 명시적 연결 없는 번역은 채우지 않는다.
4. SenseMatcher는 같은 공급원·판·뜻 ID와 동일 발음·어원 등 구조가 일치할 때만 확실 후보로 둔다. 출처 간에는 명시적 교차 링크가 있어도 사용자 검토로 보낸다. 배열 순서, 동일 철자·품사, 비슷한 영문 정의만으로 병합하지 않는다. lead 계열의 발음 차이, 의미 개수 차이, 매칭 불가는 독립 후보로 둔다.
5. DuplicateResolver는 의미 내부의 동일 예문·품사와 발음 내부의 동일 IPA·정규 URL만 표시상 묶고 모든 원출처를 보존한다. 다른 뜻의 예문은 이동하지 않는다. 기존 단어와 철자·발음이 같아도 경고만 한다.
6. Aggregator는 후보와 성공·누락·실패를 따로 반환한다. 사용자가 뜻 선택, 예문 하나와 대응 번역 수정, 출처 확인 후 저장을 명시한다. 영어 표현과 한글 뜻 최소 하나, 예문 없는 번역 금지, 외부 필드 권리 검사를 통과한 투영만 Firestore로 보낸다. 전부 실패해도 수동 경로를 유지한다.

## 재생

API가 연결한 파일의 저자·원문·라이선스·발음 연결과 명시된 지역만 사용한다. [En-us-apple.ogg](https://commons.wikimedia.org/wiki/File:En-us-apple.ogg)는 설명에 미국식이 명시돼 있다. 파일명 추정 금지. 그 외 unknown. HTTPS 정확한 호스트·사용자 정보 없음·리디렉션 거부·MIME 확인 후 사용자 동작에서만 재생한다. application/ogg는 검증한 Ogg 음성만 허용한다. 삭제·변경·만료·코덱 실패 시 숨김 또는 비활성화한다. 영속 직링크 정책 불명 시 제품 노출을 보류한다. Firebase Storage·오프라인 음성·자동 재생·TTS 없음. 실제 모바일 Safari 호환은 미검증이다.
