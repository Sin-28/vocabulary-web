# QUALITY GATES

npm run check는 validate → lint → format:check → test → build(typecheck 포함) → test:e2e → test:security → audit 순으로 첫 실패에서 중단한다. 개별 명령으로 후속 항목을 별도 확인한다. validate는 스키마·단계 일관성, 원문과 스킬 SHA256, 민감 경로·토큰·개인키 패턴을 비무시 작업 파일과 staged diff에서 검사한다. 이력·무시 파일 및 모든 비밀 형식을 보장하지 않는다. 감사는 dev 포함, 포맷은 원문·벤더·생성 파일 제외. CI는 브라우저 선택 실행이므로 전체 로컬 결과를 대체하지 않는다.
