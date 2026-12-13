# ARCHITECTURE BASELINE

P00은 React 상태 화면과 격리된 테스트만 둔다. 이후 src/features → 도메인 유스케이스 → 저장소 인터페이스, Firebase와 IndexedDB 어댑터는 바깥에서 주입한다. 공유 단어와 개인 이벤트는 별도 권한 경계다. 브라우저는 신뢰하지 않으며 Auth 식별 후 Rules가 승인과 경로별 권한을 검사한다. 정적 dist는 누구나 읽을 수 있다. [SPA rewrite](https://firebase.google.com/docs/hosting/full-config)로 직접 진입을 지원한다.
