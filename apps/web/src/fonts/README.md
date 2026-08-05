# fonts

저장소가 직접 소유하는 폰트 파일을 둔다. `src/app/layout.tsx` 의
`next/font/local` 이 여기를 참조한다.

npm 패키지를 참조하지 않는 이유는, `node_modules` 를 상대 경로로 가리키면 빌드가
패키지 매니저의 설치 레이아웃에 의존하게 되기 때문이다. pnpm 기본 설정에서는
동작하지만 `node-linker=hoisted` 나 npm, yarn workspaces 로 설치하면 그 경로가
없어 빌드가 깨진다.

## PretendardVariable.woff2

| 항목 | 값 |
|---|---|
| 출처 | https://github.com/orioncactus/pretendard |
| 버전 | 1.3.9 |
| 원본 경로 | npm `pretendard@1.3.9` 의 `dist/web/variable/woff2/PretendardVariable.woff2` |
| 크기 | 2,057,688 bytes |
| sha256 | `9599f12fd42fc0bce1cd50b47a0c022e108d7aa64dd0d1bb0ed44f3282d900b4` |
| 라이선스 | SIL Open Font License 1.1 |

굵기 45 부터 920 까지를 담은 가변 폰트 한 파일이다. 서브셋이 아니라 전체
글리프를 포함하므로 첫 방문에 2MB 를 받는다. 이 크기가 문제가 되면 패키지의
`dist/web/variable/woff2-dynamic-subset/` 로 바꾸는 선택지가 있다.

### 갱신 방법

```bash
npm pack pretendard@<version>
tar xzf pretendard-<version>.tgz
cp package/dist/web/variable/woff2/PretendardVariable.woff2 src/fonts/
```

바꾼 뒤에는 위 표의 버전, 크기, sha256 을 함께 고친다.

### 저작권 고지

```
Copyright (c) 2021 Kil Hyung-jin, with Reserved Font Name Pretendard.
https://github.com/orioncactus/pretendard

This Font Software is licensed under the SIL Open Font License, Version 1.1.
This license is copied below, and is also available with a FAQ at:
http://scripts.sil.org/OFL
```

위 고지는 배포된 npm 패키지의 CSS 헤더에 들어 있는 그대로다. 패키지에는 OFL
전문 파일이 없다. 전문이 필요하면 upstream 저장소의 `LICENSE` 를 가져온다.
