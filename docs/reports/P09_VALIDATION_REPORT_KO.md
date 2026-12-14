# P09 출시 후보 검증

2026-12-14 21:53 KST · 로컬 codex/p05-vocabulary · 후보 02ef1c32920efb13cc0079349f2c04b746c711b7 · [P10 인계](../project/P10_HANDOFF_KO.md).

## P09.01–04 요구와 구조

P08 cfefa1c를 기준으로 [통합 실행 §2·§8](../project/RELEASE_P05_P10_KO.txt)과 25개 요구·60개 시나리오를 대조했다. 60개는 등록부 수다. [P05](P05_VALIDATION_REPORT_KO.md)의 독립 복사·단일 소속, [P06](P06_VALIDATION_REPORT_KO.md)의 검색과 사전, [P07](P07_VALIDATION_REPORT_KO.md)의 초대·승인, [P08](P08_VALIDATION_REPORT_KO.md)의 읽기 전용 저장 경계를 유지한다. 단어 모델은 영어와 뜻별 한국어·품사·영어 예문, 내부 판 번호와 기술 메타데이터만 허용한다. 예전 PoC 분석과 역사 문서는 제품에서 제외한다. dictionary의 definitions는 예문 접근용 API 속성이고 발음 표지는 제거 선택자다.

## P09.05–16 운영 대상과 권한

CLI 인증으로 유일한 sinvocab, 활성 WEB 1개, 서울 asia-northeast3 기본 Native DB, 기본 Hosting https://sinvocab.web.app 및 두 기본 도메인의 승인과 Google 제공자 활성화를 읽기 전용으로 확인했다. Cloud Billing API에서 계정 미연결·결제 비활성 응답과 [Firebase 요금제 기준](https://firebase.google.com/docs/projects/billing/firebase-pricing-plans)을 대조해 Spark로 판정했다. [무료 한도와 여섯 시나리오](../operations/FREE_TIER_BUDGET.md)를 적용한다. CLI 로그인은 배포 동의와 별개다.

설정 결락 시 잠금, 승인되지 않은 사용자·관리자 개인 데이터 접근 거부, 멤버십 위조와 무단 승격 차단, 소속별 검색과 중복 검사, 검증된 이메일에만 수락 권한, 승인 철회·탈퇴·소유권 보호를 확인했다. 관리자 부여는 [최초 관리자 절차](P07_VALIDATION_REPORT_KO.md)만 사용한다. UID·인증 비밀과 실제 사용자 데이터는 기록하지 않는다.

## P09.17–28 통합 검사 및 위험

git archive 02ef1c3 원본으로 npm run validate 통과 후 P06과 동일하게 충돌 포트만 분리해 npm run check 종료 0. Vitest 12, Chromium 20, Rules·계약 17, 세션 3, 합계 52/52. 타입·lint·포맷·일반 빌드 통과. 잠금 파일의 앱 의존성 132개 항목은 Apache-2.0, MIT, BSD-3-Clause, ISC, 0BSD다. npm audit 0건. 로컬의 별도 디자인 스킬 변경은 후보에 포함하지 않았다. 15개 기본 스킬을 가진 후보 및 46개 로컬 작업 환경 모두 validate 통과.

- 로그인·승인·CRUD·다중 뜻·이동·독립 복사·전체 목록은 session.browser.ts 및 contracts.mjs에서 확인했다. 두 브라우저로 관리자 승인·가입·역할 변경·제외까지 확인했다.
- 사전은 합성 네트워크 장애 후 직접 재시도, 선택·수정·저장·출처 보존을 검증했다. 외부 HTML은 비활성 template에서 텍스트만 추출하며 결과에 img를 렌더링하지 않는다. 외부 사전의 실제 의미 정합성과 예외 저작권은 자동 보증할 수 없다. 저장 범위 제한은 P06 보고를 따른다.
- 320–1920px 9개 폭에서 두 언어·테마, 키보드와 axe 회귀를 실행하고 320px 합성 화면을 직접 확인했다. 10만 개 합성 목록 초기 표시 77ms, 페이지 전환 46ms, 힙 21MB, 측정 구간 요청 4회. 운영 비용·지연 실측은 아니다.
- 신뢰 탭만 저장하며 연결 복구 시 승인과 소속을 다시 확인한다. 만료·로그아웃·계정 격리·읽기 전용·부분 범위·설치 가능성을 검사했다. 원격 철회는 단절 중에 즉시 알 수 없다. 실제 휴대폰·스크린리더와 실제 Google 다중 계정은 미검증이다.
- 서비스 전체 쿼터를 브라우저로 강제할 수 없다. 관리자 첫 50건 제한, 소속 수에 따른 읽기 증가, 기기 저장소 축출과 향후 Firebase CLI의 Java 25 요구는 잔여 위험이다.

## P09.29–36 빌드와 출시 준비

첫 후보의 정적 산출물에 demo 문자열과 Emulator 주소가 남아 빌드 검증이 실패했다. DEV 조건으로 해당 분기를 제거하고 재빌드했다. node scripts/release-build.mjs가 활성 앱을 대조하고 공개 SDK 설정만 주입했다. 9개 파일 932925 bytes, 합산 SHA256 80700880b4e45ca96637cfcd4f1ffca81ad4bf810f15183c0e656c0c5a9e98f0. node scripts/verify-release.mjs로 로컬 주소에서 로그인 화면·대기 중인 업데이트·탭 종료 후 활성화·오프라인 로그인 차단 통과. 일반 CI는 공개 사전 호출과 운영 설정을 사용하지 않는다. 저장소의 workflow_dispatch는 FREE_TIER_CONFIRMED 조건부이고 실행하지 않았다. 원격 브랜치는 조회 당시 main 3aa697d보다 7개 앞서고 뒤처진 커밋은 없었다. 원격 변경·운영 배포는 미실시다.
