# P00 ARCHITECTURE REVIEW

Review A · 2026-12-13

git ls-files와 원문 11절, 등록부, ROADMAP, package.json을 대조했다. R01–05와 C01–05를 구분했고 §9 단계는 P04 기반과 P10 유지보수를 포함한 사용자 순서로 재배치했다. 지원 언어, 필드, UI, FSRS 확정 없음. 브라우저 런타임 직접 의존은 React와 React DOM뿐이다.

- Medium 해결. 최신 TS 7과 ESLint peer 충돌을 설치 전 발견해 TS 6.0.3으로 고정했다. jsdom 엔진 불일치도 피했다. 빌드와 lint PASS.
- Medium 완화. Hosting 문서와 요금표 기간 기준이 달라 두 한도를 동시 예산화했다. 계정 확인은 배포 전 필요하다.
- Low 해결. 별도 복제 시 원문이 누락될 위험을 기준 커밋과 SHA 검증으로 해소했다.
- Informational. 최종 PWA와 유료 경로는 포함하지 않았다. Critical/High 없음.
