---
title: TypeScript 7 을 채택한다
status: accepted
date: 2026-08-01
tags: [typescript, build, next.js]
---

## Context

TypeScript 7 은 JavaScript 컴파일러 API 를 제공하지 않는다. `next build` 는
기본적으로 그 API 를 로드해서 타입을 검사하므로, TypeScript 7 이 설치되어 있으면
빌드가 실패한다. Next.js 는 CLI 검사기로 자동 전환하지 않고, 어떤 옵션을 켜야
하는지 안내한 뒤 종료한다.

## Decision

두 앱 모두 TypeScript 7 을 쓴다. 타입 검사는 `next build` 가 프로젝트의 `tsc`
바이너리를 실행하는 방식으로 수행한다. 각 앱의 `next.config.ts` 에 있는
`experimental.useTypeScriptCli` 가 그 전환을 담당한다.

### Alternatives Considered

**TypeScript 6 유지.** 6.0.3 은 `next build` 의 기본 검사기와 호환되고
typescript-eslint 도 지원한다. 언어 기능의 최신성을 포기하는 대신 툴체인 전체가
그대로 동작했을 것이다.

**TypeScript 팀이 권장하는 side-by-side 구성.** npm alias 로 `typescript`
지정자를 `@typescript/typescript6` 에 연결하고 TypeScript 7 을 별도 이름으로
설치하는 방식이다. 실제 컴파일러는 7 로 유지되고 도구만 6 의 API 를 본다.
`tsc` 는 7.0.2, `tsc6` 은 6.0.3 으로 해석되는 것까지 확인했다. `package.json` 의
`typescript` 항목이 6.x 패키지를 가리키게 되는 점 때문에 채택하지 않았다.

## Consequences

- TypeScript 7 의 언어 기능과 검사 속도를 얻는다.
- `experimental.useTypeScriptCli` 를 지우면 빌드가 다시 깨진다. Next.js 문서는
  이 옵션을 experimental 로 표시하고 동작이 바뀔 수 있다고 명시한다.
- typescript-eslint 가 TypeScript 7 을 감지하면 import 시점에 예외를 던진다.
  `eslint-config-next` 가 그 패키지를 불러오므로 ESLint 자체가 기동하지 못한다.
  이 제약이 [0002](0002-biome-over-eslint.md) 로 이어졌다.
