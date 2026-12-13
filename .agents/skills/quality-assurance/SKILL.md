---
name: quality-assurance
description: 회귀 테스트 설계와 실패 재현 시 사용한다.
---

## 적용 범위
회귀 테스트 설계와 실패 재현. 저장소 루트의 docs/testing/TEST_STRATEGY.md 및 대상 변경을 확인한다.

## 실행과 판단
1. 요구 ID를 순수 함수·DOM·Rules·브라우저 사례에 연결하고 최소 실패부터 재현한다.
2. 환경 차단과 단언 실패를 구분하고 skip으로 숨기지 않는다.

## 검증과 실패 대응
수정 후 대상과 통합 검사를 재실행하고 성능·접근성·브라우저 공백을 표시한다. 실패하면 명령 종료 코드와 잔여 위험에 재현 조건을 남기고 해당 변경의 완료 판정을 보류한다.

## 결과
명령 종료 코드와 잔여 위험. 연관 작업에만 $project-handoff 사용.

## SinVocab 기준
US·AC·TC 연결과 거부 경로를 검증한다. 명세 검토와 실제 테스트 통과를 분리한다. 기준 문서는 docs/requirements/PRODUCT_SPEC_KO.md다.

오류 로그에 원문·UID를 남기지 않는다. 격리 PoC 및 기존 check를 구분하고 실호출은 CI에서 제외한다.
