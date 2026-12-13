---
name: pwa-development
description: 설치 manifest 오프라인 캐시 업데이트 변경 시 사용한다.
---

## 적용 범위
설치 manifest 오프라인 캐시 업데이트 변경. 저장소 루트의 docs/architecture/TECHNICAL_RISKS.md 및 대상 변경을 확인한다.

## 실행과 판단
1. 정적 자원과 사용자 저장소를 분리하고 업데이트 중 쓰기와 재접속 순서를 그린다.
2. 인증 응답 캐싱 금지, 기기 신뢰 미확인 시 영속 저장을 피한다.

## 검증과 실패 대응
iOS와 iPadOS에서 홈 화면 재실행·로그아웃·저장소 축출을 확인한다. 실패하면 기기별 지원 및 미검증 표에 재현 조건을 남기고 해당 변경의 완료 판정을 보류한다.

## 결과
기기별 지원 및 미검증 표. 연관 작업에만 $data-management 사용.

## SinVocab 기준
적법한 저장분만 읽고 편집·큐를 막는다. 재접속 시 철회를 재검증하고 계정 전환 시 잔존을 확인한다. 기준 문서는 docs/requirements/PRODUCT_SPEC_KO.md다.
