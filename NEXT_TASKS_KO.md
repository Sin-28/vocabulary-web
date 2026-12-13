# SinVocab 다음 작업

git status -sb 및 npm run validate 후 [P02 검증 기록](docs/reports/P02_VALIDATION_REPORT_KO.md)과 [현재 결정](docs/project/OPEN_QUESTIONS.md)을 확인한다. P00·P01 완료 기록은 유지된다. [P03 설계 입력](docs/project/P03_HANDOFF_KO.md)을 준비했다. 별도 승인된 P03 Master Prompt 전에는 다음 단계에 착수하지 않는다.

로컬 iCloud dataless로 Git pack 및 semver 읽기 실패가 있었다. Git pack 다운로드 후 git fsck --connectivity-only로 확인했다. 도구 의존성 읽기가 불안정하면 동일 커밋의 비동기화 임시 복제에서 npm ci --ignore-scripts와 npm run check를 실행한다. 실제 사전 호출은 기본 회귀에서 제외한다. 공개 배포는 P09 검증 후 P10 별도 승인 대상이다.

## P02.22

P02.01–21 검증 완료. P02.22는 공개 main 푸시 재승인 대기다. 승인 후 git ls-remote origin refs/heads/main으로 분기 여부를 확인하고 git push origin main 및 원격 HEAD 대조 후 상태를 마감한다.
