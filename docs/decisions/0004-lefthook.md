---
title: git 훅 러너는 lefthook 을 쓴다
status: accepted
date: 2026-08-01
tags: [git, hook, lefthook, ci]
---

## Context

커밋 전에 아무 검사도 돌지 않아서, 포맷이 어긋난 코드가 그대로 올라가고 CI 에서야
드러났다.

프런트엔드는 이 저장소지만 백엔드는 Python 이고 저장소가 갈려 있다. 훅 러너를
저장소마다 다른 것으로 고르면 훅 설정 문법과 우회 방법을 두 벌 익혀야 한다.
그래서 이번 선택은 이 저장소만 보고 정할 문제가 아니었다.

## Decision

git 훅 러너는 lefthook 을 쓴다. 훅 정의는 루트 `lefthook.yml` 한 곳에 둔다.

pre-commit 은 staged 파일만 검사한다. 검사 대상 목록은 lefthook 의
`{staged_files}` 로 받고 `glob` 으로 확장자를 거른다.

**타입 검사는 훅에 두지 않는다.** 타입 검사는 파일 목록으로 좁힐 수 없어 전체
트리를 봐야 하는데, lefthook 에는 unstaged 변경을 감추는 수단이 없다. 그러면 훅이
커밋될 스냅샷이 아니라 작업 트리를 검사하게 되고, 커밋과 무관한 편집이 커밋을
막거나 반대로 문제가 있는 스냅샷을 통과시킨다. 파일 단위로 좁힐 수 없는 검사는
훅이 아니라 CI 가 맡는다.

### Alternatives Considered

**husky + lint-staged.** JS 저장소에서 가장 흔한 조합이다. husky 자체에는 staged
파일 필터링이 없어서 lint-staged 를 함께 써야 하고, 훅 정의는 `.husky/` 아래
셸 스크립트로 흩어진다. 무엇보다 Node 저장소에서만 쓸 수 있어서 Python 백엔드와
공유가 안 된다.

**simple-git-hooks.** 가장 가볍지만 staged 파일 필터링도 병렬 실행도 없다. 훅에서
전체 트리를 도는 명령을 부르는 형태가 되어 이번에 피하려던 문제로 돌아간다.

**`core.hooksPath` 로 직접 관리.** 의존성이 0이다. 대신 staged 목록 계산, 병렬
실행, 건너뛰기, 설치 자동화를 전부 직접 짜야 한다. 그 결과물이 결국 lefthook 이
이미 하는 일의 축소판이 된다.

## Consequences

- 의존성 하나와 YAML 하나로 끝난다. `glob`, `exclude`, `parallel`,
  `{staged_files}` 가 모두 설정으로 제공되므로 훅에 셸 스크립트를 쓰지 않는다.
- 같은 설정 문법을 Python 백엔드에서도 쓴다. lefthook 은 npm, pip, gem, go,
  homebrew 로 같은 Go 바이너리를 배포한다. 백엔드에서는 `pip install lefthook`
  으로 들이고 `lefthook.yml` 만 저장소에 맞게 쓴다.
- JS 생태계에서는 husky 만큼 흔하지 않다. 처음 보는 사람은 `lefthook.yml` 문법을
  따로 익혀야 한다.
- 바이너리는 플랫폼별 `optionalDependencies` 로 들어온다. 지원 목록에 없는
  플랫폼에서는 설치가 되지 않는다.
- 훅은 `pnpm install` 이 자동으로 건다. 훅을 건너뛰려면 `LEFTHOOK=0` 을 붙여
  커밋한다.
- 훅에 명령을 추가할 때는 파일 목록으로 좁혀지는 것인지 먼저 본다. 좁혀지지 않는
  검사를 넣으면 작업 트리를 검사하게 되고, 사람들이 `--no-verify` 를 습관처럼
  쓰기 시작한다. 그런 검사는 CI 로 보낸다.
