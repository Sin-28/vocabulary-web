---
name: project-handoff
description: 세션 중단 재개 및 단계 종료 시 사용한다.
---

## 적용 범위
세션 중단 재개 및 단계 종료. 저장소 루트의 docs/project/HANDOFF_PROTOCOL.md 및 대상 변경을 확인한다.

## 실행과 판단
1. 상태와 실제 diff를 대조하고 완료 증거와 미완료 파일 및 다음 명령을 압축 기록한다.
2. 기존 성공은 입력 변경 시에만 다시 조사하고 차단은 완료에서 뺀다.

## 검증과 실패 대응
validate와 새 세션 진입 경로를 확인한다. 실패하면 상태 파일과 NEXT_TASKS_KO에 재현 조건을 남기고 해당 변경의 완료 판정을 보류한다.

## 결과
상태 파일과 NEXT_TASKS_KO. 연관 작업에만 $project-governance 사용.

## SinVocab 기준
현재 단계 완료 증거와 차기 설계 질문을 분리한다. P01 인계 시 ADR-002와 사전 조사표를 확인한다. 기준 문서는 docs/requirements/PRODUCT_SPEC_KO.md다.
