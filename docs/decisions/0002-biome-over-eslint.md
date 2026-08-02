---
title: ESLint 대신 Biome 을 쓴다
status: accepted
date: 2026-08-01
tags: [lint, format, biome, next.js]
---

## Context

[0001](0001-typescript-7.md) 에서 TypeScript 7 을 채택하면서 ESLint 가 아예
기동하지 못하게 됐다. typescript-eslint 는 로드 시점에 TypeScript 메이저 버전을
확인하고 7 이상이면 예외를 던진다. `eslint-config-next` 가 그 패키지를 import
하므로 우회할 지점이 없다. 릴리스와 canary 양쪽 모두 같은 가드를 갖고 있고,
추적 이슈 typescript-eslint#10940 은 TypeScript 7.1 이상을 목표로 한다.

## Decision

린트와 포맷을 모두 Biome 으로 처리한다. ESLint 와 `eslint-config-next` 는
저장소에서 제거한다.

설정은 Biome v2 의 모노레포 구성을 따른다. 공통 규칙은 루트 `biome.json` 에 두고,
앱은 `"extends": "//"` 로 상속받아 자기 차이만 선언한다. Biome 확장은 워크스페이스
루트에서 활성화되므로 루트에 설정과 바이너리가 모두 있어야 에디터 연동이 동작한다.

루트 설정은 `create-next-app --biome` 산출물을 기준으로 하되 네 가지를 바꿨고,
각각 이유가 코드에 남지 않는다.

**`domains` 를 `all` 로.** `next: "recommended"` 로는 `noSyncScripts` 와
`noNextAsyncClientComponent` 가 켜지지 않는다. 이 둘은 Next.js 가 recommended 로
분류하는 규칙이고, 후자는 async client component 라는 실제 버그를 잡는다.

**Tailwind 디렉티브 파싱 활성화.** 없으면 Tailwind v4 의 `@theme`,
`@custom-variant` 를 파싱하지 못해 `globals.css` 에서 린트가 실패한다.

**`public` 제외.** Biome 은 ESLint 와 달리 SVG 도 검사 대상으로 삼는다.

**`useComponentExportOnlyModules` 에 App Router 예외.** 이 규칙은 컴포넌트와 함께
다른 값을 export 하는 것을 막는데, App Router 는 `layout.tsx` 에서 `metadata` 를
export 하도록 요구한다. route segment config export 이름을 허용 목록에 넣는다.

### Alternatives Considered

**pnpm `overrides` 와 `packageExtensions`.** typescript-eslint 하위 트리만
TypeScript 6 API 를 보게 하는 방법과, TypeScript 6 을 실제 dependency 로 주입하는
방법을 모두 시도했다. 둘 다 lockfile 에 설정이 기록되기는 하지만 해석 결과는
바뀌지 않는다. `typescript` 는 peer dependency 라서 pnpm 이 importer 쪽에서
해석하고, overrides 는 선언된 dependency 간선에만 적용되기 때문이다.

**oxlint.** TypeScript 컴파일러에 의존하지 않아 같은 문제를 피하고, 타입 인지
규칙의 충실도는 Biome 보다 높다. `create-next-app` 이 제공하는 린터 선택지가
ESLint 와 Biome 뿐이라, oxlint 로 가면 Next.js 가 지원하지 않는 경로를 직접
떠안게 되므로 채택하지 않았다.

## Consequences

- 린터와 포매터를 한 도구로 통합한다. 이 저장소에는 포매터가 없었다.
- Biome 의 타입 인지 규칙은 자체 타입 추론을 쓰고 `typescript` 패키지를 참조하지
  않는다. 앞으로 TypeScript 를 올려도 린트가 깨지는 경로가 생기지 않는다.
- `@next/eslint-plugin-next` 의 21개 규칙 중 Biome 에 대응이 있는 것은 11개다.
  대응이 없는 10개 가운데 6개는 Pages Router 전용이라 해당하지 않는다. 실질적으로
  검사가 사라진 규칙은 `no-html-link-for-pages`, `no-css-tags`,
  `next-script-for-ga`, `no-assign-module-variable` 넷이다. Biome 2.x 의 GritQL
  플러그인으로 일부는 재구현할 수 있으나, `no-html-link-for-pages` 는 href 가 실제
  라우트인지 파일 시스템에서 확인해야 해서 재현이 어렵다.
- `apps/admin` 은 `src/components/ui` 아래에서
  `useComponentExportOnlyModules` 를 끈다. shadcn 이 컴포넌트와 variant 를 짝지어
  export 하는 형태로 코드를 생성하고 컴포넌트를 추가할 때마다 이름이 늘어나기
  때문이다. 이 디렉터리는 shadcn 이 관리하는 영역으로 두고 직접 작성한 컴포넌트는
  바깥에 둔다.
- 규칙을 바꿀 때는 루트 설정을 고친다. 앱 설정에 규칙을 직접 넣으면 두 앱이
  갈라지고, 그 차이가 의도된 것인지 알 수 없게 된다.
- Biome 을 올릴 때는 루트와 두 앱의 의존성을 함께 올린다. 확장이 쓰는 것은 루트
  바이너리이고 `turbo run lint` 가 쓰는 것은 앱 바이너리라, 버전이 갈리면 에디터와
  CI 가 다른 판정을 내린다.
- 이후 린트와 포맷은 Turborepo 팬아웃을 거치지 않고 루트에서 한 번 실행하도록
  바꿨다. 앱별로 나눠 돌리면 저장소 루트의 파일이 어디에서도 검사되지 않기
  때문이다. 위 항목에서 말한 앱 바이너리는 이제 CI 경로에 없고, `pnpm --filter`
  로 한쪽만 볼 때만 쓰인다. 버전을 함께 올려야 하는 이유 자체는 그대로다.
