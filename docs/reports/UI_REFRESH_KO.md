# SinVocab · R03 / W01 화면 개편

2026-12-14 · P05 이후 UI 검토. 기존 P03 모노톤 기록 이후 사용자가 제공한 두 이미지를 시각 기준으로 채택했다. ADR-009와 개인 기록 격리 유지. 사용자 최종 검토는 DESIGN_REVIEW_PENDING이다.

## 레퍼런스에서 가져온 기준

첨부본을 약 2배 해상도로 해석했다. 첫 이미지의 40px 로고, 좌우 약 3% 여백, 흰 상단과 청회색 바탕의 경계, 왼쪽 제목과 수량, 오른쪽 추가 동작, 알약형 전환과 점선 빈 상태를 적용했다. 색은 육안 근사값이다. src/style.css의 배경 #f0f7f9, 표면 #fff, 본문 #112c3c, 보조 #526f83, 경계 #c5dce6, 강조 #106b7c가 공통 기준이다. 금색은 책 모양 로고의 외곽과 책갈피에 한정했다. 제목은 시스템 둥근 글꼴과 한글 대체 글꼴, 본문은 시스템 산세리프를 쓴다. 별도 폰트 요청이 없으며 기기별 자형은 다를 수 있다.

두 번째 이미지의 512px 패널과 24px 안쪽 여백, 16px 열 간격, 12px 입력 모서리, 얕은 하단 그림자와 어두운 배경막을 반영했다. 포커스 테두리, 최소 44px 버튼 높이, 고정 취소·저장을 우선했다. 540px 이하에서는 입력을 한 열로 전환한다. 목록은 760px 이하에서 뜻을 아래로 배치한다. 데스크톱은 처음 세 단어장으로 바로 이동하며 모든 크기에서 선택 목록을 유지한다. 이미지의 검색·학습 단계는 기존 단어장 선택으로 대응하고 발음·태그·메모를 추가하지 않았다.

## 직접 검토한 렌더링

- 합성 화면 · [목록](../design/screens/teal-1100list.png) · [빈 목록](../design/screens/teal-1100empty.png) · [단어 입력](../design/screens/teal-1100edit.png) · [태블릿](../design/screens/teal-768list.png) · [모바일 입력](../design/screens/teal-375edit.png) · [다크 상세](../design/screens/teal-night.png)
- demo-vocabulary · [로그인](../design/screens/teal-login.png) · [승인 후 첫 화면](../design/screens/teal-auth.png) · [영문 다크 목록](../design/screens/teal-real.png)
- 첫 비교에서 선택 글자와 수정·삭제 동작의 강조 수준을 조정하고 입력 예시를 넣었다. 테마 전환 중 배경만 늦게 바뀌어 9개 폭에서 axe 대비 실패가 발생했다. 색 전환을 즉시 적용하고 누르는 동작만 남겼다. 홈 링크의 화면 문구를 덮던 접근성 이름도 제거했다. 재검사에서 통과했다.
- design-system과 Impeccable의 대비·위계 기준, UI UX Pro Max 터치 권고를 참고했다. Awesome DESIGN.md의 Notion 사례와 Frontend Design의 주제 중심 원칙은 비교에만 사용했다. Taste의 홍보용 연출은 제외했다.
- R03 / W01 · tests/prototype.spec.ts에서 320–1920px 9개 폭, 두 테마, 긴 표현, 키보드와 포커스 복귀, 단어장 전환과 빈 화면에서의 추가, 짧은 뷰포트 편집창과 axe를 확인한다. tests/app.spec.ts는 sin-shell-2 캐시의 정적 파일 범위를 확인한다. tests/session.browser.ts는 실제 인증 경로와 승인·철회·공유 기기 격리를 demo에서 확인한다.

## 최종 검증

20:48 KST npm run check 종료 코드 0. 기존 개발 서버와 메모리 데이터를 보존하기 위해 임시 복사본에서 Auth 9199, Firestore 8180, Hosting 5102, Vite 5276으로 포트만 바꿨다. 단위·통합 12, 브라우저 14, Rules·계약 16, 로그인·격리 2로 44/44 통과. npm audit 0건. 같은 demo 프로젝트의 복수 인스턴스 경고 및 차기 Firebase CLI의 Java 25 요구 경고가 있었다. Chromium 기반 자동 검증으로 실제 휴대폰의 가상 키보드와 스크린리더 조작은 미검증이다.
