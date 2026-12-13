---
name: release-management
description: 버전 CI 릴리스 및 롤백 준비 시 사용한다.
---

## 적용 범위
버전 CI 릴리스 및 롤백 준비. 저장소 루트의 docs/operations/CI_POLICY.md 및 대상 변경을 확인한다.

## 실행과 판단
1. Git diff와 잠금 파일을 검토하고 버전과 변경 이력을 맞춘 뒤 검증된 빌드 해시를 남긴다.
2. 비용 미확인 또는 배포 승인 부재 시 로컬에서 멈춘다.

## 검증과 실패 대응
check 및 이전 버전 복구 가능성을 확인한다. 실패하면 커밋과 롤백 대상에 재현 조건을 남기고 해당 변경의 완료 판정을 보류한다.

## 결과
커밋과 롤백 대상. 연관 작업에만 $free-tier-management 사용.

## SinVocab 기준
P09 검증과 P10 출시 전에 무료 전송량, 사전 이용 조건, 기본 주소, 승인·철회와 오프라인 격리를 재검증한다. 기준 문서는 docs/requirements/PRODUCT_SPEC_KO.md다.
