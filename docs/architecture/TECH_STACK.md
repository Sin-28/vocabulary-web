# TECH STACK

2026-12-13 [React](https://react.dev/learn/build-a-react-app-from-scratch) + [Vite](https://vite.dev/guide/) + strict TS. TS latest 7은 typescript-eslint peer 밖이므로 6 계열 사용. Vite 기본 JSX 변환, hooks 미사용. Vitest 및 React 서버 렌더와 실제 Chromium으로 검증. jsdom 최신은 현 Node patch 미지원, RTL은 상호작용 시 재검토. Firebase SDK는 [Rules 테스트](https://firebase.google.com/docs/rules/unit-tests) 전용. [Emulator](https://firebase.google.com/docs/emulator-suite/install_and_configure) Java 21.
[Tailwind](https://tailwindcss.com/docs/installation/using-vite) 플러그인과 Router, Lucide는 peer 범위 적합, 화면이 단일 상태라 P03–04까지 보류. Dexie와 PWA는 데이터 소유 및 캐시 정책 후, [ts-fsrs](https://github.com/open-spaced-repetition/ts-fsrs)는 P12 번들·고정 시각 검증 후 결정. PC·모바일 지원, 버전별 기준은 P02에서 검토.
아래 npm 공식 registry latest 스냅샷은 이름, 버전, 라이선스, Node, peer, unpacked bytes 순이며 번들 크기와 다르다. 실제 채택 버전은 package-lock.json.

```text
@axe-core/playwright 4.14.1 MPL-2.0 >=22.12.0 {'playwright-core': '>= 1.0.0'} 48901
@eslint/js 10.0.1 MIT ^20.19.0 || ^22.13.0 || >=24 {'eslint': '^10.0.0'} 15687
@firebase/rules-unit-testing 6.0.0 Apache-2.0 >=24.12.0 {'firebase': '^13.0.0'} 174360
@playwright/test 1.66.0 Apache-2.0 >=20 {} 28544
@tailwindcss/vite 4.3.5 MIT None {'vite': '^5.2.0 || ^6 || ^7 || ^8'} 12016
@testing-library/dom 10.4.2 MIT >=18 {} 2467302
@testing-library/react 16.3.3 MIT >=18 {'react': '^18.0.0 || ^19.0.0', 'react-dom': '^18.0.0 || ^19.0.0', '@types/react': '^18.0.0 || ^19.0.0', '@types/react-dom': '^18.0.0 || ^19.0.0', '@testing-library/dom': '^10.0.0'} 339581
@types/node 26.6.12 MIT None {} 2586929
@types/react 19.3.3 MIT None {} 408472
@types/react-dom 19.3.0 MIT None {'@types/react': '^19.3.0'} 32862
@vitejs/plugin-react 6.3.1 MIT ^20.19.0 || >=22.12.0 {'vite': '^8.0.0', 'oxc-transform-react': '>=0.152.0 <0.157.0', '@rolldown/plugin-babel': '^0.1.7 || ^0.2.0 || ^0.3.0', 'babel-plugin-react-compiler': '^1.0.0'} 47669
ajv 8.20.0 MIT None {} 1033496
dexie 4.4.7 Apache-2.0 None {} 3242014
eslint 10.17.0 MIT ^20.19.0 || ^22.13.0 || >=24 {'jiti': '*'} 2990121
eslint-plugin-react-hooks 7.1.1 MIT >=18 {'eslint': '^3.0.0 || ^4.0.0 || ^5.0.0 || ^6.0.0 || ^7.0.0 || ^8.0.0-0 || ^9.0.0 || ^10.0.0'} 4095735
firebase 13.5.0 Apache-2.0 None {} 40708608
firebase-tools 15.39.0 MIT >=20.0.0 || >=22.0.0 || >=24.0.0 {} 6273204
jsdom 31.3.0 MIT ^22.22.2 || ^24.15.0 || >=26.0.0 {'@napi-rs/canvas': '^1.0.13'} 7069408
lucide-react 1.91.0 ISC None {'react': '^16.5.1 || ^17.0.0 || ^18.0.0 || ^19.0.0', '@types/react': '*'} 37140421
prettier 3.10.2 MIT >=14 {} 11486965
react 19.3.1 MIT >=0.10.0 {} 178663
react-dom 19.3.1 MIT None {'react': '^19.3.1'} 8067632
react-router 8.5.4 MIT >=22.22.0 {'react': '>=19.2.7', 'react-dom': '>=19.2.7', '@types/react': '>=19.2.0', '@types/react-dom': '>=19.2.0'} 3098096
tailwindcss 4.3.5 MIT None {} 787200
ts-fsrs 6.0.1 MIT >=24.0.0 {} 847585
typescript 7.0.2 Apache-2.0 >=16.20.0 {} 2497498
typescript-eslint 8.75.0 MIT ^18.18.0 || ^20.9.0 || >=21.1.0 {'eslint': '^8.57.0 || ^9.0.0 || ^10.0.0', 'typescript': '>=4.8.4 <6.1.0'} 42738
vite 8.4.2 MIT ^20.19.0 || >=22.12.0 {'tsx': '^4.8.1', 'jiti': '>=1.21.0', 'less': '^4.0.0', 'sass': '^1.70.0', 'yaml': '^2.4.2', 'stylus': '>=0.54.8', 'terser': '^5.16.0', 'esbuild': '^0.27.0 || ^0.28.0', 'sugarss': '^5.0.0', '@types/node': '^20.19.0 || >=22.12.0', 'sass-embedded': '^1.70.0', '@vitejs/devtools': '^0.7.1 || ^0.8.0 || ^0.9.0'} 2579201
vite-plugin-pwa 2.0.0 MIT >=20.19.0 {'vite': '^3.1.0 || ^4.0.0 || ^5.0.0 || ^6.0.0 || ^7.0.0 || ^8.0.0', 'workbox-build': '^7.4.1', 'workbox-window': '^7.4.1', '@vite-pwa/assets-generator': '^1.0.0 || ^2.0.0'} 241827
vitest 5.1.2 MIT ^22.12.0 || ^24.0.0 || >=26.0.0 {'vite': '^6.4.0 || ^7.0.0 || ^8.0.0', 'jsdom': '*', 'happy-dom': '*', '@vitest/ui': '5.1.2', '@types/node': '^22.0.0 || >=24.0.0', '@edge-runtime/vm': '*', '@opentelemetry/api': '^1.9.0', '@vitest/coverage-v8': '5.1.2', '@vitest/browser-preview': '5.1.2', '@vitest/coverage-istanbul': '5.1.2', '@vitest/browser-playwright': '5.1.2', '@vitest/browser-webdriverio': '^5.0.0-beta.5 || >=5.0.0'} 2903430
```

P04 현재 React hooks와 hash 탐색, Firebase 13.5.0 모듈, Zod 4.6.7 strict 검증, 브라우저 기본 IndexedDB·SW를 사용한다. 위 P00 스냅샷의 SDK 테스트 전용·hooks 미사용은 종료했다. 기존 잠금 버전 두 개를 직접 런타임 의존성으로 지정했다. 추가 UI·상태관리·오프라인 패키지는 없다.
