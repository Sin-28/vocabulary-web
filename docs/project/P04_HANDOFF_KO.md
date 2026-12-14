# P04 Application Foundation 입력

P04는 별도 승인 전 착수하지 않는다. [디자인 검토](../design/P03.md)와 [검증 보고](../reports/P03_VALIDATION_REPORT_KO.md)를 먼저 확인한다. 디자인 승인은 대기 중이다.

- src/main.tsx는 DEV에서 Prototype을 선택하고 빌드에서는 기존 App을 사용한다. 검토한 탐색·폼·토큰과 테스트를 유지한다. Workspace의 해시 경로별 화면과 상태 갱신을 기능별로 더 나누고 인증 경계를 연결한다. 모의 로그인 분기를 운영에서 활성화하지 않는다.
- src/domain.ts의 Book, Word, Sense와 개인 Note, 검색과 transfer는 화면용 투영이다. Repository의 동기 전체 스냅샷은 모의 계약이다. Firebase 연결 전 비동기 조회·페이지·취소·버전 충돌·부분 실패 계약을 유스케이스별로 추가한다. 단어 변경과 개인 기록을 별도 경로로 쓰고 검토한 필드만 복사한다. 저장 순서 기반 정렬은 서버 시각과 ID 순서로 바꾼다.
- src/mock.ts의 authenticate, memory와 지연을 실제 Google 인증과 승인·멤버십 확인으로 교체한다. 권한 결정은 UI 외에 Rules로 강제한다. 기본 거부 유지, poc/model.rules와 poc/security.mjs는 검토용이다. 초대 수락과 계정 간 동기화, 철회 전파, 삭제 복구는 미구현이다.
- 신뢰 기기 정책과 모의 전환은 실제 캐시가 아니다. poc/local.mjs의 격리·만료·전환을 참조해 UID별 로컬 저장, 공동 기기 비영속, 7일 미만 열람과 온라인 승인 재확인을 구현한다. 대량 조회 전 poc/capacity.mjs로 Spark 예산을 다시 확인한다.
- P06 Provider는 [사전 설계](../architecture/DICTIONARY.md)와 [ADR-008](../decisions/ADR-008.md)을 따른다. 합성 출처 문자열을 실데이터에 사용하지 않는다. 원문·판·저자·라이선스·수정 여부를 필드별로 보존하고 권리 미확인 값은 제외한다. poc/domain.mjs의 정규화와 실패 분기를 참고한다.
