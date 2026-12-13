# P02 시스템 아키텍처 및 기술 검증 · 2026-12-14 KST

## 단계별 증거

| P02 | 상태    | 근거와 범위                                                                                                                                                                            |
| --- | ------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 01  | PASS    | main과 origin b541c9e 일치, 시작 변경 없음. P00·01 기록, 등록부 25개와 시나리오 56개 기준선 PASS. 원문 해시 유지. 신규 4개 추가. GitHub 도구 노출, Firebase MCP 미노출로 로컬 CLI 사용 |
| 02  | PASS    | [경계와 다이어그램 9개](../architecture/P02.md)                                                                                                                                        |
| 03  | PASS    | 실제 Chromium 세 API CORS 및 영어 절 파싱                                                                                                                                              |
| 04  | PASS    | [권리 행렬](../architecture/DICTIONARY.md). 미확인 필드 저장 제외                                                                                                                      |
| 05  | PASS    | 200×3 구조 관측과 별도 경계 8×3, 아래 한계 포함                                                                                                                                        |
| 06  | PASS    | 공급원 간 자동 병합 금지, 합성 7가지 실패 조합과 수동 대안                                                                                                                             |
| 07  | PASS    | Free 링크 실패와 Commons 실제 종료 확인, 모바일 실기기는 미검증                                                                                                                        |
| 08  | PASS    | [논리 관계와 생명주기](../architecture/MODEL.md)                                                                                                                                       |
| 09  | PASS    | 물리 경로·필드·크기·Rules 예산 설계, 운영용 스키마 확정은 보류                                                                                                                         |
| 10  | PASS    | [ADR-002](../decisions/ADR-002.md), 동일 영역 원자 이동 실패 및 별도 ID 수정 격리                                                                                                      |
| 11  | PASS    | Google 로그인 및 콘솔 초기화 설계, 운영 관리자 생성 NOT APPLICABLE                                                                                                                     |
| 12  | PASS    | 격리 Rules 허용·거부 및 REST 익명 403                                                                                                                                                  |
| 13  | PASS    | 다중 뜻·공백·필터·정렬·허가된 소속 중복 제거                                                                                                                                           |
| 14  | PASS    | IDB 분리, rev 경쟁, 변경 커서 설계                                                                                                                                                     |
| 15  | PASS    | 오프라인 열람·제거·만료 경계. 실제 SW 설치 NOT RUN                                                                                                                                     |
| 16  | PASS    | [A–F 시뮬레이션](../operations/CAPACITY.md), C부터 초기 수신 분할                                                                                                                      |
| 17  | PASS    | 5개 크기 브라우저 측정 및 오류 분류                                                                                                                                                    |
| 18  | PASS    | [위협·잔여 위험](../architecture/TECHNICAL_RISKS.md)                                                                                                                                   |
| 19  | PASS    | A–G 격리 PoC, 제품 통합이나 실기기 판정 제외                                                                                                                                           |
| 20  | PASS    | 아래 다섯 관점 검토                                                                                                                                                                    |
| 21  | PASS    | [결정](../decisions/P02_ADRS.md), [추적표](../project/REQUIREMENTS_TRACEABILITY.md), 스킬 15개                                                                                         |
| 22  | BLOCKED | [인계 입력](../project/P03_HANDOFF_KO.md) 작성, 일반 푸시 승인 대기                                                                                                                    |

## 실제 API 구조 측정

[표본](../../poc/terms.txt) 행 순서대로 명사 30, 동사 30, 형용사 20, 부사 10, 다의어 30, 동철이음어 10, 전문어 30, 구동사 20, 숙어 20. 고유 200개. A apple로 CORS 확인, B 필수 20개와 quickly, 경계 입력 8개, C 미조회 179개. B는 순차, C는 호스트당 1개씩 최대 3개, 응답 후 1.6초 대기, 429 관찰 없음. 9초 제한. 결과는 [본문 없는 통계](../../poc/sample.jsonl)만 보존한다.

| 공급원   | 조회 | 한국어·필수 후보 | IPA | 품사 | 영어 예문 | 음성 단서 | 필수+IPA·품사·예문 | 다의 | 표현 /40 | p50 / p95 ms |
| -------- | ---- | ---------------- | --- | ---- | --------- | --------- | ------------------ | ---- | -------- | ------------ |
| Free     | 187  | 0                | 155 | 187  | 162       | 154       | 0                  | 180  | 29       | 386 / 449    |
| 한국어판 | 157  | 154              | 4   | 141  | 5         | 106       | 2                  | 90   | 12       | 389 / 612    |
| 영어판   | 200  | 0                | 171 | 189  | 182       | 198       | 0                  | 188  | 40       | 1127 / 1885  |
| 합집합   | 200  | 154              | 171 | 192  | 184       | 198       | 133                | 188  | 40       | 해당 없음    |

표현·시간 외 분모는 각각 200이다. 조회는 의미 구조 1개 이상, 다의는 같은 공급원에서 2개 이상이다. IPA는 슬래시 경계가 있는 구조 후보만 센다. 영어판 한국어 번역 추출은 미구현이다. 영어 정의를 뜻으로 계산하지 않았다. 합집합은 77% 한국어 후보와 66.5% 주요 네 항목 동시 존재를 나타낸다. 권리 확인·의미 정합성·최종 유효성 통과율은 아니다. 요청부터 JSON 수신까지 Free 199개(초기 404 하나 시간 누락), 각 Wiki 200개다. 48개 부분 누락 전부 다른 공급원에 구조가 남았다(48/48).

의미 구조는 각각 2437, 490, 4022건이다. Free의 정의 내 예문 1052/2437, 한국어판 한글 포함 482/490. Wiki의 용례 요소는 중복과 다중 예문이 가능해 의미별 충족률로 환산하지 않았다. lead가 48/10/83개로 달라 배열 대응을 폐기했다. 실제 의미 매칭 정확도와 중복 제거 정확도는 기준 집합 부재로 NOT VERIFIED다. 합성 사례 6행 중 중복 한 쌍만 통합, 나머지 5개 독립 후보와 두 출처 유지. 대응 한국어 번역과 전체 필드·미국/영국별 실제 재생률은 PARTIALLY VERIFIED 또는 미측정이며 0%로 해석하지 않는다.

Free는 라이선스 표기가 있는 HTTPS 링크, Wiki는 audio 요소를 센다. Free 8개 실제 요청은 모두 404 text/html로 0/8 재생, 영어판 apple에 연결된 Commons 파일은 application/ogg, CC BY-SA 3.0, 미국식 명시, Chromium 음소거 ended 1/1 (0.604초). UK 파일·iOS Safari NOT RUN. 이 표본을 전체 성공률로 일반화하지 않는다.

경계값 zzzqjxxy는 404와 missingtitle, ApPlE는 Free만 응답, well-being은 한국어판 정의 구조 없음, don't는 세 곳 응답, café는 한국어판 영어 절 없음, apples는 한국어판 미등재, running은 세 곳 응답, colour는 한국어판 정의 구조 없음. 빈 문자열과 121자는 합성 검증에서 거부했다.

## 재현 명령과 장애 복구

동일 HEAD의 임시 복제본에서 npm ci --ignore-scripts --no-audit 후 실행했다. Node 24.14.0, Java 21, Chromium 160. Git pack과 semver 파일 iCloud dataless로 git diff 128과 Firebase CLI 잘못된 버전 거부 1 발생. 원본은 pack을 다운로드해 연결성을 재확인했다. 브라우저 sandbox 기동 거부는 허용된 로컬 실행으로 복구했다. 첫 Wiki 파서의 DocumentFragment.createElement 오류를 document.createElement로 수정해 재측정했다. 비활성 문서의 localhost 하위 요청 실패가 관찰되어 재실행 코드에서 localhost 하위 요청을 차단했다. 처음에는 application/ogg를 제외했으나 확인된 파일만 재검증했다. 넘겨주기 첫 페이지가 비어 한국어판 표본으로 확인했다.

- npm run validate, node scripts/validate-requirements.mjs, git diff --check PASS. 시크릿·원문·상태·해시·25개 요구·60개 시나리오·로컬 링크 확인.
- npm run check PASS. ESLint, Prettier, Vitest 6/6, tsc --noEmit, Vite build, Playwright 2/2, 기존 demo Auth·Hosting·Firestore 5/5, npm audit 0건. CLI 16 이후 Java 25 필요 경고는 업그레이드 시 재검토한다.
- node --test poc/domain.mjs PASS 5/5. node poc/local.mjs PASS. node poc/capacity.mjs와 node poc/results.mjs는 측정 결과 재집계용이다.
- node_modules/.bin/firebase emulators:exec --project demo-vocabulary --only firestore 'node --test poc/security.mjs' PASS 1/1. 권한·철회·개인 자료·경쟁·이동·복사를 묶은 테스트다. 루트 Rules는 변경하지 않았다.
- 별도 실호출은 node poc/live.mjs apple, node poc/probe.mjs, node poc/audio.mjs. 200개 전체 재측정은 요청 정책 재확인 후 REFRESH=1 node poc/live.mjs로 별도 출력한다. 일반 실행은 기존 통계가 있는 항목을 건너뛴다. probe의 실제 넘겨주기, apple 한국어판 영어 절에 기대 뜻 존재와 Free IPA·명사 확인 PASS. 세 요청 병렬 547ms는 Wiki section=0인 연결 점검으로 전체 문서 지연과 다르다.

## 다섯 관점 검토

- A 제품 범위. P05 제외 열의 단어 본문 모순을 수정하고 TTS 요구를 폐기했다. 평면 참조·한 예문·개인 정보·전체 검색을 유지한다.
- B 데이터. 동일 철자 ID 분리, 영역 이동 실패 원자성, 예상 버전 충돌을 확인했다. 무제한 중첩 배열과 삭제 집계는 운영 Rules에서 추가 검증한다.
- C 보안. Viewer 강등 직후와 사본 편집 후 원본 유지 검사를 추가해 재통과했다. 공유 기기 비영속, 신뢰 기기 7일의 잔여 철회 지연을 기록했다.
- D 사전. URL 존재와 재생을 분리하고 불확실한 후보를 자동 병합하지 않는다. 권리 검증 전 영속 저장 금지, 수동 입력 유지.
- E 운영. 반복 전체 수신 대신 예산 분할과 제한 상태를 인계한다. 월 0원은 서비스 무중단을 뜻하지 않는다.

P02의 판정은 설계와 격리 실현성 범위다. 실사용 장치, 배포, 전체 데이터 정답률, 실제 가입·출시 승인을 포함하지 않는다. 추가 위험은 [등록부](../architecture/TECHNICAL_RISKS.md)에 있다.

## 최종 Git 인계

d2eb319에 설계와 PoC를 저장했다. 추가 probe의 ESLint no-undef 실패(1)를 globalThis.performance로 수정한 826f57f 트리에서 npm run check를 재실행해 PASS했다. 원본과 검증 복제본의 Git 트리 34f84eb17562726a56c89fc1ee07ca46ba1a7d1c가 일치한다. 공개 diff에 실사용 자료·API 본문·음성 파일·비밀 키·빌드 산출물이 없는지 검토했다. 첫 git push origin main은 자동 승인 검토에서 기본 브랜치 명시 승인 부족으로 실행 전 거부됐다.
P02.01–21 검증 완료. P02.22는 공개 main 푸시 재승인 대기다. 승인 후 git ls-remote origin refs/heads/main으로 분기 여부를 확인하고 git push origin main 및 원격 HEAD 대조 후 상태를 마감한다.
