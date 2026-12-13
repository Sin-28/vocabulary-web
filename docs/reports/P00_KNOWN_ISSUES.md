# P00 KNOWN ISSUES

2026-12-13 미해결 Critical/High 없음. P00 필수 차단 없음.

| 등급          | 잔여 위험                                                                                 | 확인 시점                                        |
| ------------- | ----------------------------------------------------------------------------------------- | ------------------------------------------------ |
| Medium        | Firebase CLI 하위 major override, deprecated json-ptr/node-domexception 및 url.parse 경고 | 업데이트와 P09 전 audit·회귀, 운영 CLI 별도 검증 |
| Medium        | 계정별 무료 잔액·초과 차단 미확인, Hosting 일/월 표기 차이                                | CI·배포 전, 현재 외부 실행 없음                  |
| Low           | firebase-tools 16부터 Java 25 예고                                                        | CLI 변경 전 JDK 재검증                           |
| Low           | Chromium 이외 실기기 및 SW 동작 미확인                                                    | P04–09                                           |
| Informational | 호스트 승인 필요, 선택 MCP·원격 CI 미시험                                                 | 환경 전환 시 재확인                              |
