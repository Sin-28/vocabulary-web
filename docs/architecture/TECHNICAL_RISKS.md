# TECHNICAL RISKS

P02에서 [Firestore 캐시](https://firebase.google.com/docs/firestore/manage-data/enable-offline) 단독 또는 메모리 캐시 + [IndexedDB](https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API)/Dexie 소유 방식 비교. 이중 쓰기 금지. 삭제 표시, 버전 충돌, 멱등 키, 재시도와 권한 철회 순서를 두 기기에서 검증한다. 공유 기기는 기본 비영속, 오프라인 쓰기 큐 금지, 로그아웃 시 다중 탭 종료·잔존 검사. 축출에 대비해 권한 재확인 후 재수신 검증.
초대 방식은 관리자 수동 승인과 대안 비교, 클라이언트 자체 승격 금지. 변경분 페이지와 리스너 해제, Rules 조회 증폭 계측. P12에서 FSRS 버전·시간대·로그 보존과 재계산 비용 비교.
PWA는 localhost 및 HTTPS에서 manifest와 수동 SW 또는 [Vite PWA](https://vite-pwa-org.netlify.app/guide/) 비교. 해시된 정적 자원만 캐시하고 HTML/SW 갱신, 온라인 저장 중 새 버전 보류. iOS/iPadOS 설치·독립 창·축출·백그라운드 중단은 실기기 검증. 현재 등록 없음.
가져오기 채택 시 CSV 수식 주입과 JSON 크기·스키마·오염 키 차단, 원문 보존 후 NFC와 Intl.Collator의 언어별 차이 시험. [음성](https://developer.mozilla.org/en-US/docs/Web/API/Web_Speech_API)은 로컬 음성 부재 시 안내와 텍스트 대체, 외부 전송 금지.
