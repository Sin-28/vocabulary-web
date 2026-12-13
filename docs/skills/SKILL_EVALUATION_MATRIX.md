# SKILL EVALUATION MATRIX

주체/날짜/채택 신호는 SKILL_RESEARCH, 권리는 SKILL_LICENSES와 연결. 텍스트는 Codex 형식 적용 가능, 실행형은 호환 미시험. 로컬 문서 비용 0, 설치 다운로드와 외부 계정 비용은 별도 검토.

| 주체 / 이름                       | 판정                  | 용도·중복·의존·위험                                           | kB   |
| --------------------------------- | --------------------- | ------------------------------------------------------------- | ---- |
| Vercel React Best Practices       | Optional              | P04 렌더링, Next 전용 제외 필요, 로컬 규칙 다수               | 7    |
| Vercel Composition Patterns       | Optional              | 컴포넌트 분해, 디자인 스킬과 일부 중복                        | 3    |
| Vercel Web Design Guidelines      | Deferred              | 동봉 지침 접근성 리뷰, 권리 추가 확인                         | 2    |
| Anthropic frontend-design         | Deferred              | P03 취향 선결 위험, 텍스트                                    | 9    |
| Anthropic webapp-testing          | Rejected              | Python Playwright와 쉘, npm 테스트 중복                       | 4    |
| obra using-superpowers            | Rejected              | 전역 작업 강제와 hook 충돌                                    | 3    |
| Next Level Builder ui-ux-pro-max  | Deferred              | Python CSV 검색, 디자인 데이터 검토 필요                      | 19   |
| lackeyjb playwright-skill         | Rejected              | Node20+ Playwright 다운로드·임의 실행, 테스트 중복            | 8    |
| Firebase firebase-firestore       | Deferred              | CLI 운영 DB 설정 범위 과다                                    | 6    |
| Firebase firestore-rules-creation | Adopt with Adaptation | 문서 격리 검토만 추출, 로컬 전용                              | 29→1 |
| OpenAI curated playwright         | Rejected              | npx 원격 최신 CLI 중복                                        | 4    |
| OpenAI security-best-practices    | Optional              | 프레임워크별 문서, Rules 직접 대체 불가                       | 9    |
| anglesite pwa                     | Deferred              | 빌드·Node 실행과 standalone 강제, 타사 도구 문법, PWA 결정 전 | 13   |
| addyosmani web-quality-audit      | Deferred              | Lighthouse와 브라우저 제어, P08 재검토                        | 10   |
| addyosmani performance            | Optional              | P08 trace 분석, 로컬 DevTools 우선                            | 14   |
| addyosmani accessibility          | Optional              | 렌더 트리 검토, axe와 일부 중복                               | 14   |
