---
name: firebase-security
description: Rules와 멤버십 또는 관리자 권한 변경 시 사용한다.
---

## 적용 범위
Rules와 멤버십 또는 관리자 권한 변경. 저장소 루트의 docs/project/CONSTRAINTS.md 및 대상 변경을 확인한다.

## 실행과 판단
1. 경로별 get list create update delete 표에 익명·미승인·본인·타인·철회 사용자와 각 공동 역할을 교차한다.
2. 승인과 권한을 서버에서 검증하고 역할 자체 변경과 미지 필드 및 잘못된 타입은 거부한다.

## 검증과 실패 대응
에뮬레이터에서 소유자 위조와 권한 상승 거부 및 확정 허용 사례를 함께 검증한다. 실패하면 권한표와 실패한 경로에 재현 조건을 남기고 해당 변경의 완료 판정을 보류한다.

## 결과
권한표와 실패한 경로. 연관 작업에만 $firestore-document-review 사용.

## SinVocab 기준
공동 역할과 서비스 승인을 구별한다. 개인 메모·태그·별표와 비인가 중복 후보가 노출되지 않도록 검증한다. 기준 문서는 docs/requirements/PRODUCT_SPEC_KO.md다.

승인과 영역 역할을 분리한다. poc/security.mjs로 개인 경로·철회·참조 거부를 확인한다.
