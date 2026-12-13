# REQUIREMENTS TRACEABILITY

| ID      | 설계                  | 구현                               | 검증 및 범위                                 |
| ------- | --------------------- | ---------------------------------- | -------------------------------------------- |
| R01     | ARCHITECTURE_BASELINE | firestore.rules                    | security.mjs 전체 거부만, 승인 경로 P02 이후 |
| R02     | FREE_TIER_POLICY      | firebase.json, ci.yml              | 수동 검토, 계정 미확인                       |
| R03     | TECHNICAL_RISKS       | src/style.css                      | app.spec.ts 폭 2종만, 기기·저장 P04 이후     |
| R04     | CONSTRAINTS           | firestore.rules                    | security.mjs 거부 60회                       |
| R05     | HANDOFF_PROTOCOL      | scripts/validate.mjs, package.json | P00_VALIDATION_REPORT 참조                   |
| C01–C05 | OPEN_QUESTIONS        | 없음                               | P01 결정 대기                                |

추가 시 ID별 출처·승인일·설계 링크·코드 경로·테스트명·마지막 결과와 잔여 범위를 기록한다.
