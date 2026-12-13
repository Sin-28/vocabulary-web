---
name: project-architecture
description: 모듈 경계 및 의존성 설계 시 사용한다.
---

## 적용 범위
모듈 경계 및 의존성 설계. 저장소 루트의 docs/architecture/ARCHITECTURE_BASELINE.md 및 대상 변경을 확인한다.

## 실행과 판단
1. UI에서 저장소까지 호출 방향을 그리고 SDK를 어댑터에 한정한다.
2. 새 런타임 의존은 기존 API 대안과 번들 증분을 비교한 뒤 채택한다.

## 검증과 실패 대응
도메인 단독 테스트와 빌드 크기를 비교한다. 실패하면 ADR과 경계도에 재현 조건을 남기고 해당 변경의 완료 판정을 보류한다.

## 결과
ADR과 경계도. 연관 작업에만 $free-tier-management 사용.

## SinVocab 기준
ADR-002에서 다대다 참조와 공동 편집의 개인 원본 침범을 분석한다. 사전 원본·응답·캐시·사용자 데이터·개인 정보를 분리한다. 기준 문서는 docs/requirements/PRODUCT_SPEC_KO.md다.

docs/architecture/MODEL.md와 영역별 읽기·쓰기, 정적 셸과 계정별 IndexedDB 책임을 대조한다.
