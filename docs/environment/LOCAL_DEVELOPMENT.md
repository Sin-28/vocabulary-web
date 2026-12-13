# LOCAL DEVELOPMENT

Node 24.14.0, npm 11.9.0, JDK 21(java -version), Git 필요. firebase-tools 16 전환 전 JDK 25 요구 재확인. 빈 복제에서 아래 순서로 실행한다.

```sh
npm ci
npx --no-install playwright install chromium --only-shell
npm run check
npm run dev
```

Linux에서는 Chromium 시스템 라이브러리 필요 시 Playwright install에 --with-deps 추가. 최초 실행에서 npm, 브라우저, Firestore jar 다운로드와 audit 네트워크가 필요하다. 프로젝트 .npmrc는 lifecycle script를 끈다. npm run dev는 http://127.0.0.1:5173, Ctrl+C 종료. npm run build 후 npm run preview(4173) 또는 npm run emulators(Auth 9099, Firestore 8080, Hosting 5002). Hub 4400과 보조 포트도 비워 둔다. test:security 전에 수동 에뮬레이터를 종료한다. demo-vocabulary 외 대상과 로그인 불필요. PERMISSION_DENIED는 거부 단언에서 기대한 로그다. .env 복사 불필요. manifest, SW, 동기화, 실제 인증 UI는 아직 없다.
