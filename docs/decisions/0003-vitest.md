---
title: 단위 테스트는 Vitest 로 돌린다
status: accepted
date: 2026-08-01
tags: [test, vitest, typescript, next.js]
---

## Context

두 앱에 테스트가 하나도 없었다. 검사는 타입과 린트뿐이라 렌더 단계에서 깨지는
회귀를 잡을 방법이 없었다.

[0001](0001-typescript-7.md) 과 [0002](0002-biome-over-eslint.md) 을 거치면서
툴체인에서 TypeScript 컴파일러 API 에 의존하는 조각을 걷어낸 상태였다. 새로
들이는 도구가 그 의존을 다시 끌고 들어오면 TypeScript 를 올릴 때마다 같은 문제를
반복하게 된다.

Next.js 16 은 App Router 용 테스트 가이드로 Jest 와 Vitest 를 모두 제공한다
(`node_modules/next/dist/docs/01-app/02-guides/testing/`). 둘 중 어느 쪽도 막혀
있지 않았으므로 이번에는 강제된 선택이 아니었다.

## Decision

단위 테스트와 컴포넌트 테스트는 Vitest 로 돌린다. 렌더링은 React Testing
Library, DOM 환경은 jsdom 을 쓴다. 설정은 앱마다 `vitest.config.mts` 에 두고,
루트에서는 Turborepo 의 `test` 태스크로 팬아웃한다.

Next.js 가이드와 두 군데가 다르고, 둘 다 이유가 코드에 남지 않는다.

**`vite-tsconfig-paths` 대신 `resolve.tsconfigPaths`.** 가이드는 경로 별칭을
위해 플러그인 설치를 시키지만, Vite 가 같은 기능을 기본 옵션으로 제공한다.
의존성을 하나 줄인다.

**`globals: true`.** React Testing Library 는 전역 `afterEach` 가 있을 때만
자동 cleanup 을 등록한다. 이것이 없으면 한 파일의 두 번째 테스트가 앞 테스트의
DOM 을 물려받고, 실패 메시지는 cleanup 이 아니라 단언문을 가리킨다.

### Alternatives Considered

**Jest.** TypeScript 7 이 Jest 를 막지는 않는다. `next/jest` 는 SWC 로 변환하고
컴파일러 API 를 쓰지 않는다. 실제로 깨지는 것은 ts-jest 와 `jest.config.ts` 를
읽기 위한 ts-node 쪽이다. 이 저장소의 `typescript` 는 7.0.2 이고 `version` 과
`versionMajorMinor` 만 export 한다는 것을 확인했다. 즉 `jest.config.js` 와
`next/jest` 로 우회하면 동작한다. 그 우회를 유지하는 것이 툴체인에서 컴파일러
API 의존을 걷어내 온 방향과 맞지 않아 채택하지 않았다. ESM 도 걸린다. Jest 30
문서는 ESM 지원을 여전히 experimental 로 표시하고 `--experimental-vm-modules`
실행을 요구한다.

**`node:test`.** 의존성이 가장 적다. 다만 jsdom 환경과 JSX 변환을 직접 배선해야
하고, Next.js 가이드가 다루지 않으므로 앱 설정과 어긋났을 때 참고할 문서가 없다.

**E2E 만 두기.** Next.js 문서는 async server component 에 대해 단위 테스트 대신
E2E 를 권한다. 그렇다고 E2E 만 두면 컴포넌트 단위 회귀를 잡는 비용이 지나치게
커진다. E2E 는 나중에 별도로 얹는 편이 낫다고 보고 이번 범위에서 제외했다.

## Consequences

- 설정 파일 하나로 끝나고 transform 배선이 없다. ESM 이 기본이라 `.mts` 설정
  파일이 그대로 동작한다.
- Vite 파이프라인이 하나 늘어난다. 이 저장소는 다른 곳에서 Vite 를 쓰지 않으므로
  앱의 실제 빌드(Turbopack)와 테스트의 변환 경로가 서로 다르다. 변환 차이로만
  드러나는 문제는 테스트가 잡지 못한다.
- `globals: true` 를 끄면 자동 cleanup 이 조용히 사라진다. 테스트가 하나뿐인
  파일에서는 증상이 보이지 않다가 두 번째 테스트를 추가하는 사람에게 터진다.
- async server component 를 Next.js 문서는 Vitest 미지원으로 표시한다. 컴포넌트를
  함수로 호출한 뒤 `await` 해서 렌더하면 동작하는 것을 확인했고 테스트도 그 형태로
  쓴다. 다만 이것은 컴포넌트를 직접 호출하는 것이라 클라이언트 훅이나 컨텍스트에
  의존하는 트리에는 쓸 수 없다. 그런 경우는 E2E 로 넘긴다.
- Vitest 설정은 두 앱에 각각 있다. 지금은 같은 내용이지만 앱별 경로 별칭과 환경이
  갈릴 수 있어 공유하지 않는다. 한쪽만 고치면 두 앱의 테스트 환경이 갈라진다.
