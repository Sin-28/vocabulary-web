---
name: firebase-development
description: Auth Firestore Hosting SDK 및 에뮬레이터 변경 시 사용한다.
---

## 적용 범위
Auth Firestore Hosting SDK 및 에뮬레이터 변경. 저장소 루트의 docs/environment/LOCAL_DEVELOPMENT.md 및 대상 변경을 확인한다.

## 실행과 판단
1. 로컬 demo ID와 loopback을 먼저 확인하고 데이터 어댑터에 페이지 제한과 구독 해제를 둔다.
2. 연결 실패 시 운영 폴백을 금지한다.

## 검증과 실패 대응
test:security와 SPA 직접 접근을 재현한다. 실패하면 호출 수와 에뮬레이터 결과에 재현 조건을 남기고 해당 변경의 완료 판정을 보류한다.

## 결과
호출 수와 에뮬레이터 결과. 연관 작업에만 $firebase-security 사용.

## SinVocab 기준
Google 인증과 승인을 분리하고 전체 검색에 반복 읽기가 없는지 계측한다. 단절 중 쓰기 큐 금지. 기준 문서는 docs/requirements/PRODUCT_SPEC_KO.md다.

P04 이후 npm run test:security로 Rules·저장소 계약을, npm run test:foundation으로 합성 계정 전환과 승인 철회를 확인한다. 두 명령은 별도 demo Emulator를 시작하므로 기존 인스턴스와 동시에 실행하지 않는다.
