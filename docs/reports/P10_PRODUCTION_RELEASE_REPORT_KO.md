# P10 · 정식 출시 28/28

2026-12-15 KST · PRODUCTION_RELEASE_COMPLETE · [운영 서비스](https://sinvocab.web.app) · [배포 코드](https://github.com/Sin-28/vocabulary-web/commit/9914304b0c7f3d0abe0b07a944be315740f715e1)

## P10.01–12 · 운영 배포 PASS

- 소유자가 sinvocab 운영 배포, GitHub 작업 브랜치 push와 검증 후 main 병합을 승인했다. [P09 후보](P09_VALIDATION_REPORT_KO.md)와 76a2dbe 사이에는 인계 문서만 변경됐다. git archive의 운영 후보 파일 9개 합산 해시는 P09 결과와 동일했다. 로컬의 별도 디자인 스킬 변경은 제외했다.
- 배포 전후 결제 계정 미연결·결제 비활성, 활성 웹 앱 하나, Google 제공자 활성화 및 두 기본 도메인 허용을 확인했다. Spark 유지. 유료 서비스와 Actions 실행 없음. 총 사용량 및 월말 사용 실적은 미측정이다.
- 기본 DB의 이전 Rules 버전 eb60064b-2e1c-4cf3-a766-38ca6d20c54c는 기본 거부다. 01:39 새 버전 a454b70e-4ec0-4555-bd5a-250ed4bfafe4 배포 후 운영 원문과 로컬 firestore.rules 일치 확인. 복합 색인 5개를 배포하고 필드·방향별로 READY 5/5를 확인한 다음 Hosting을 배포했다.
- 01:45 Hosting 최초 버전 9431eb2e47cc6013. Chromium에서 네트워크 차단 중 새로고침하면 navigator.onLine이 true로 돌아오면서 로그인 버튼이 활성화됐다. 사이트의 정적 아이콘으로 캐시를 우회하는 HEAD 요청을 추가하고 5초 제한 및 세션 취소를 적용했다. 확인 실패 시 로그인과 쓰기를 잠근다. scripts/verify-release.mjs는 잘못된 온라인 신호를 강제로 재현한다.
- 01:47 수정 버전 371890982cc137cc. 운영 산출물 9개 933137 bytes, 빌드 SHA256 f7fabaec76b67b74f2a9f7043e0519ee4383408ccf1339d3443532b1b6743b51. npm run check 52/52 PASS(분리한 demo 포트, Vitest 12, 브라우저 20, Rules 17, 로그인 세션 3). npm audit 0. node scripts/release-build.mjs 및 node scripts/verify-release.mjs 통과.
- 운영 Chromium에서 HTTPS 루트·/home·새로고침 로그인 화면, 인증 handler 200, 정적 파일 9개 200과 바이트 일치, Cache-Control max-age=3600 확인. 설치 가능성 오류와 런타임 예외 0건. 서비스워커 하에서 오프라인 새로고침 잠금 재검사 PASS. 실제 기기 설치·로그인 사용자 오프라인은 미검증이다.

## P10.13–22 · 2026-12-15 02:14 KST 운영 검증

- 본인 제공 식별자, Google 인증 및 이메일 검증 여부, 프로젝트 소유자와 승인 대기 신청을 대조했다. 기존 관리자와 승인 부재 확인 후 신청 버전을 조건으로 승인·관리자 문서를 한 번에 신규 생성했다. 재조회, Safari 대기 화면 전환, 서비스 관리 진입과 재로그인을 확인했다. 익명 단어장 요청은 403이었다.
- 전체 단어에서 임시 개인 단어장을 만들고 영어 구문 등록, 품사·예문 펼치기, 뜻 변경, 대소문자·공백 검색을 확인했다. Wiktionary 후보를 직접 선택해 추가하고 출처·판·라이선스를 확인한 뒤 삭제했다. 남은 합성 단어 한 개와 해당 단어장을 앱에서 삭제했다. 재연결 후 화면 0개, 서버 소유자·이름 일치 단어장 0개였다.
- Safari 구독 시간 초과로 쓰기가 잠겨 Safari에만 장기 폴링을 적용했다. 9914304의 npm run check 52/52 및 audit 0. Chromium 로그인 회귀에서 한 세션은 Safari UA로 분기를 실행했다. 02:10 Hosting 99474b1ff941860c 배포, 933233 bytes SHA256 602a62690b5f5cc967f70bbd717fc4da5663453e319edbcf63e7a96b6ff27f82. HTTPS 9/9 일치, SPA 새로고침과 인증 경로 정상. Safari 재로그인 후 변경된 뜻을 다시 읽었다. 삭제 직후 일시 잠금이 재발했고 다시 연결 한 번으로 복구했다. 원인과 장기 안정성은 미확정이다.
- 운영 기본 세션 연결 단절 시 변경 잠금, Chromium 서비스 워커와 오프라인 재시작 로그인 잠금, 설치 가능성 오류 0을 확인했다. 결제 연결·활성화 모두 false. 배포 크기와 색인 5개 확인, 전체 사용량 미측정.
- 판정 범위는 소유자 한 명과 기본 세션이다. 일반 사용자 제한·자기 승인 및 관리자 승격 거부는 Rules 검사, 두 계정 협업과 신뢰 기기 저장 후 읽기 전용 열람은 demo에서 검증했다. §9에 따라 추가 실계정, 기기 신뢰 동의가 필요한 운영 열람 및 모바일 설치는 선택 후속으로 분류했다. 운영에서 해당 시나리오는 미실행이다.

## P10.23–28 · 출시와 복구

GitHub codex/p05-vocabulary와 main의 기존 ee72d1d에서 검증한 9914304 및 인계 문서만 fast-forward 대상으로 정했다. 별도 스킬 변경 제외. [복구 절차](../project/P10_HANDOFF_KO.md)에 따라 Hosting 직전 371890982cc137cc로 복귀 가능하나 Safari 시간 초과 위험이 있다. Rules·색인·스키마 변경 없음은 직전 Hosting과의 비교다. 접근 통제 사고 시 기본 거부판을 우선 복원하고 재검증한다. 데이터와 색인은 유지한다. 실제 롤백 미실행.

필수 사용자 조치 없음. [P11 인계](../project/P11_HANDOFF_KO.md)만 작성했다.
