# FREE TIER POLICY

2026-12-14 P02 재검토 기준. 가입·배포 직전 재확인. 결제 등록, Blaze, 초과 유료 사용 금지.

- [Spark](https://firebase.google.com/pricing) Google/이메일 기본 인증 무료 범위만, SMS 제외. Identity Platform 50K MAU 표기와 [인증별 일 한도](https://firebase.google.com/docs/auth/limits)는 별개다. 인증 메일 및 요청 제한 시 대기하고 자동 재시도 폭주 차단.
- [Firestore Standard](https://firebase.google.com/docs/firestore/quotas) 무료 DB 한 개, 1 GiB, 하루 읽기 50000, 쓰기 20000, 삭제 20000, 월 송신 10 GiB. 일 한도 태평양 자정경 초기화. 초과 오류 시 동기화 중단. TTL, 관리형 백업 등 결제 필요 기능 제외.
- [Hosting](https://firebase.google.com/docs/hosting/usage-quotas-pricing) 저장 10 GB 도달 시 새 배포 불가, 전송 월 10 GB 도달 후 유예 뒤 다음 달까지 중지 가능. 원문 월 기준과 일치하지만 요금표 360 MB/일 표기도 함께 적용한다. 기본 web.app HTTPS만 사용, App Hosting 제외.
- [GitHub Free](https://docs.github.com/en/billing/reference/product-usage-included) public 표준 hosted runner 실행 무료, larger runner 제외. [과금 기준](https://docs.github.com/en/billing/concepts/product-billing/github-actions) 저장소별 캐시 10 GB, 공유 연산 잔액과 초과 지출 차단 확인 전 실행 금지. 초과 시 계정 설정에 따라 과금 위험이 있어 로컬로 전환한다.

P02에서 [용량 모델](CAPACITY.md)과 [공급원별 정책](../architecture/DICTIONARY.md)을 적용한다. 기본 Google 로그인만 사용하고 Identity Platform 업그레이드를 전제하지 않는다. [Spark 정책](https://firebase.google.com/docs/projects/billing/firebase-pricing-plans)상 초과 서비스가 제한될 수 있다. Firestore 일일 초기화와 Hosting 월 제한을 구분한다. Actions는 수동 차단 유지, 실행 0회.

추가 AI 검색은 [Worker 무료 운영 지침](../architecture/DICTIONARY.md)을 따른다. 한도 초과 시 수동 입력을 유지하고 결제 플랜으로 전환하지 않는다.
