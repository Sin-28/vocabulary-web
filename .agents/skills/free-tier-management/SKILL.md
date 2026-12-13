---
name: free-tier-management
description: 클라우드 기능이나 CI 사용량 변경 시 사용한다.
---

## 적용 범위
클라우드 기능이나 CI 사용량 변경. 저장소 루트의 docs/operations/FREE_TIER_BUDGET.md 및 대상 변경을 확인한다.

## 실행과 판단
1. 사용자 수에 세션·문서·재접속·규칙 조회를 곱하고 인덱스와 버전 보관을 더한다.
2. 공식 한도 불명 또는 결제 요구 시 기능을 보류한다.

## 검증과 실패 대응
최악 일일 부하와 월 전송량을 각각 대조한다. 실패하면 한도 대비 비율과 중단 절차에 재현 조건을 남기고 해당 변경의 완료 판정을 보류한다.

## 결과
한도 대비 비율과 중단 절차. 연관 작업에만 $release-management 사용.

## SinVocab 기준
Spark 월 0원. 유료 사전·검색·음성·AI와 결제 등록 금지. P02와 배포 전에 정책을 다시 확인한다. 기준 문서는 docs/requirements/PRODUCT_SPEC_KO.md다.

node poc/capacity.mjs로 최초·재접속·Rules 읽기를 합산하고 외부 음성 전송량을 분리한다.
