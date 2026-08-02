# front

실서비스 웹과 관리자 앱을 함께 담은 pnpm 워크스페이스다.

| 앱 | 대상 |
|---|---|
| `apps/web` | 실제 사용자가 보는 서비스 |
| `apps/admin` | 운영자용 관리 화면 |

두 앱은 동시에 띄우는 것을 전제로 하므로 서로 다른 포트를 쓴다. 포트는 각 앱의
`package.json` 스크립트에 있다.

## 시작하기

```bash
pnpm install
pnpm dev
```

루트 스크립트는 Turborepo 를 거쳐 두 앱에 동시에 적용된다. 한쪽만 다루려면
`pnpm --filter web <script>` 를 쓴다.

`pnpm install` 은 lefthook 으로 pre-commit 훅을 건다. 훅은 staged 파일만 Biome 으로
검사한다. 타입 검사는 전체 트리를 봐야 하는데 lefthook 에는 unstaged 변경을 감추는
수단이 없어서, 커밋 대상이 아닌 편집까지 검사 결과에 섞인다. 그래서 타입 검사는
훅이 아니라 CI 가 맡는다. 훅을 건너뛰려면 `LEFTHOOK=0 git commit` 을 쓴다.

## 알아둘 것

**`packages/` 는 비어 있다.** 워크스페이스 glob 에는 포함되어 있지만 공유할 코드가
생기기 전까지 아무것도 만들지 않기로 했다. 빈 디렉터리는 git 이 추적하지 않으므로
새로 clone 하면 보이지 않는다. 두 앱이 공유할 것이 생기면 여기에 만든다.

**린트와 포맷은 Biome 이고 ESLint 는 쓰지 않는다.** 규칙은 루트 `biome.json` 에
있고 앱 설정은 차이만 선언한다. 규칙을 바꿀 때는 루트를 고친다. 린트와 포맷만은
Turborepo 팬아웃을 거치지 않고 루트에서 Biome 을 한 번 실행한다. 앱별로 나눠 돌리면
저장소 루트의 파일이 어디에서도 검사되지 않기 때문이다.

**에디터 설정이 저장소에 들어 있다.** `.vscode/extensions.json` 이 권하는 확장을
설치해야 타입 검사와 저장 시 포맷이 동작한다. TypeScript 7 은 별도 언어 서버를
쓰기 때문에 확장 없이는 에디터가 기본 tsserver 로 동작한다.

**`apps/admin` 만 shadcn/ui 를 쓴다.** `src/components/ui` 는 shadcn 이 생성하고
관리하는 영역이므로 직접 만든 컴포넌트는 그 바깥에 둔다.

## 결정 기록

되돌리기 어렵거나 이유가 코드에 남지 않는 결정은 [DECISIONS.md](DECISIONS.md) 에
기록한다. 기록 기준과 작성 절차도 거기에 있다.
