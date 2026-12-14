# P10 · 배포 완료, 운영 검증 대기

2026-12-15 KST · PRODUCTION_VERIFICATION_PENDING · [운영 서비스](https://sinvocab.web.app) · [배포 코드](https://github.com/Sin-28/vocabulary-web/commit/16e37d0be5c6e1569a3bb6df30dec1985b50196a)

## P10.01–12 · 운영 배포 PASS

- 소유자가 sinvocab 운영 배포, GitHub 작업 브랜치 push와 검증 후 main 병합을 승인했다. [P09 후보](P09_VALIDATION_REPORT_KO.md)와 76a2dbe 사이에는 인계 문서만 변경됐다. git archive의 운영 후보 파일 9개 합산 해시는 P09 결과와 동일했다. 로컬의 별도 디자인 스킬 변경은 제외했다.
- 배포 전후 결제 계정 미연결·결제 비활성, 활성 웹 앱 하나, Google 제공자 활성화 및 두 기본 도메인 허용을 확인했다. Spark 유지. 유료 서비스와 Actions 실행 없음. 총 사용량 및 월말 사용 실적은 미측정이다.
- 기본 DB의 이전 Rules 버전 eb60064b-2e1c-4cf3-a766-38ca6d20c54c는 기본 거부다. 01:39 새 버전 a454b70e-4ec0-4555-bd5a-250ed4bfafe4 배포 후 운영 원문과 로컬 firestore.rules 일치 확인. 복합 색인 5개를 배포하고 필드·방향별로 READY 5/5를 확인한 다음 Hosting을 배포했다.
- 01:45 Hosting 최초 버전 9431eb2e47cc6013. Chromium에서 네트워크 차단 중 새로고침하면 navigator.onLine이 true로 돌아오면서 로그인 버튼이 활성화됐다. 사이트의 정적 아이콘으로 캐시를 우회하는 HEAD 요청을 추가하고 5초 제한 및 세션 취소를 적용했다. 확인 실패 시 로그인과 쓰기를 잠근다. scripts/verify-release.mjs는 잘못된 온라인 신호를 강제로 재현한다.
- 01:47 수정 버전 371890982cc137cc. 운영 산출물 9개 933137 bytes, 빌드 SHA256 f7fabaec76b67b74f2a9f7043e0519ee4383408ccf1339d3443532b1b6743b51. npm run check 52/52 PASS(분리한 demo 포트, Vitest 12, 브라우저 20, Rules 17, 로그인 세션 3). npm audit 0. node scripts/release-build.mjs 및 node scripts/verify-release.mjs 통과.
- 운영 Chromium에서 HTTPS 루트·/home·새로고침 로그인 화면, 인증 handler 200, 정적 파일 9개 200과 바이트 일치, Cache-Control max-age=3600 확인. 설치 가능성 오류와 런타임 예외 0건. 서비스워커 하에서 오프라인 새로고침 잠금 재검사 PASS. 실제 기기 설치·로그인 사용자 오프라인은 미검증이다.

## P10.13–22 · 소유자 확인 필요

소유자가 실제 Google 계정으로 로그인하고 본인 UID를 확인해야 한다. 신청 순서만으로 지정하지 않는다. 운영 관리자 권한은 부여하지 않았다. 초기 승인과 관리자 확인, 일반 사용자 권한, 실사용 CRUD·사전 추가·검색·권한 변경·오프라인 열람은 NOT RUN이다. 운영 데이터에 테스트 항목을 기록하지 않았다. 추가 계정이나 실제 기기 테스트를 Emulator 결과로 대체하지 않는다.

## P10.23–25 · GitHub와 복구

작업 브랜치 codex/p05-vocabulary를 push하고 승인된 검증 후 원격 main을 3aa697d에서 16e37d0으로 fast-forward했다. 두 원격 ref를 확인했다. 강제 push·가시성 변경 없음. 후속 인계 커밋은 코드와 분리한다.

복구는 [P10 절차](../project/P10_HANDOFF_KO.md)를 따른다. 직전 Hosting 버전은 오프라인 버튼 문제가 있으므로 해당 문제를 감안하고 복구한다. 접근 통제 사고는 이전 기본 거부 Rules 복원과 재검증이 우선이다. 색인 삭제·데이터 역변환·계정 변경은 자동으로 하지 않는다. 실제 복구는 실행하지 않았다.

P10.26–28 및 정식 출시 완료 판정은 운영 검증 후 진행한다. P11 미착수.
