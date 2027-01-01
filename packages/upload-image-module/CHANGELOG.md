# Change Log

## 6.7.6

### Patch Changes

- @wangeditor-next/basic-modules@6.7.6
- @wangeditor-next/core@6.7.6

## 6.7.5

### Patch Changes

- Updated dependencies [c0c5545]
  - @wangeditor-next/core@6.7.5
  - @wangeditor-next/basic-modules@6.7.5

## 6.7.4

### Patch Changes

- Updated dependencies [fa9fe8f]
  - @wangeditor-next/core@6.7.4
  - @wangeditor-next/basic-modules@6.7.4

## 6.7.3

### Patch Changes

- Updated dependencies [c58cc04]
- Updated dependencies [5c3b313]
  - @wangeditor-next/core@6.7.3
  - @wangeditor-next/basic-modules@6.7.3

## 6.7.2

### Patch Changes

- Updated dependencies [c2f4f4b]
- Updated dependencies [39aeabf]
  - @wangeditor-next/core@6.7.2
  - @wangeditor-next/basic-modules@6.7.2

## 6.7.1

### Patch Changes

- Updated dependencies [e9b9ee7]
  - @wangeditor-next/basic-modules@6.7.1
  - @wangeditor-next/core@6.7.1

## 6.7.0

### Patch Changes

- Updated dependencies [f4df904]
  - @wangeditor-next/core@6.7.0
  - @wangeditor-next/basic-modules@6.7.0

## 6.6.2

### Patch Changes

- Updated dependencies [4b3a864]
  - @wangeditor-next/core@6.6.2
  - @wangeditor-next/basic-modules@6.6.2

## 6.6.1

### Patch Changes

- Updated dependencies [3475c5b]
  - @wangeditor-next/basic-modules@6.6.1
  - @wangeditor-next/core@6.6.1

## 6.6.0

### Minor Changes

- e64ae80: Add opt-in `MENU_CONF.uploadImage.insertAsBlock` so each uploaded image is inserted in its own paragraph instead of flowing inline next to the previous one. The default stays inline; `insertImageNode` accepts a new `{ block }` option for custom integrations.

### Patch Changes

- Updated dependencies [33dd177]
- Updated dependencies [e8de811]
- Updated dependencies [e0de777]
- Updated dependencies [e64ae80]
  - @wangeditor-next/basic-modules@6.6.0
  - @wangeditor-next/core@6.6.0

## 6.5.2

### Patch Changes

- Updated dependencies [3d19733]
  - @wangeditor-next/core@6.5.2
  - @wangeditor-next/basic-modules@6.5.2

## 6.5.1

### Patch Changes

- Updated dependencies [390a68f]
  - @wangeditor-next/core@6.5.1
  - @wangeditor-next/basic-modules@6.5.1

## 6.5.0

### Minor Changes

- 527fcba: Modernize the workspace toolchain and expand Slate support to ^0.124.0 || ^0.126.2 while retaining the existing Vue, React, Uppy, Yjs and Snabbdom consumer peer ranges. Keep the release in the 6.x product line without a content-schema migration.

  The Vue adapter keeps Vue 3.0-compatible runtime helpers and declarations, and table resize flags retain their nullable public types. Uppy 6 and i18next 26 are deferred; the full editor continues to use Uppy 5 and i18next 23. Development tooling and collaboration demos use the newer Vite, Vitest, TypeScript, React, Vue, Yjs, y-websocket and UnoCSS integrations. See docs/dependency-modernization.md for supported versions, validation and rollback.

### Patch Changes

- Updated dependencies [0421701]
- Updated dependencies [fd54be4]
- Updated dependencies [527fcba]
- Updated dependencies [80d52cb]
  - @wangeditor-next/core@6.5.0
  - @wangeditor-next/basic-modules@6.5.0

## 6.4.3

### Patch Changes

- 0835b1a: Replace the remaining package Rollup builds with tsdown/Rolldown while preserving ESM, UMD, CSS, multi-entry, and declaration entrypoints.
- Updated dependencies [0835b1a]
  - @wangeditor-next/basic-modules@6.4.3
  - @wangeditor-next/core@6.4.3

## 6.4.2

### Patch Changes

- Updated dependencies [838813c]
- Updated dependencies [12f4986]
  - @wangeditor-next/basic-modules@6.4.2
  - @wangeditor-next/core@6.4.2

## 6.4.1

### Patch Changes

- @wangeditor-next/basic-modules@6.4.1
- @wangeditor-next/core@6.4.1

## 6.4.0

### Patch Changes

- Updated dependencies [a733b35]
- Updated dependencies [85dbfdd]
  - @wangeditor-next/core@6.4.0
  - @wangeditor-next/basic-modules@6.4.0

## 6.3.0

### Patch Changes

- Updated dependencies [8f210be]
  - @wangeditor-next/core@6.3.0
  - @wangeditor-next/basic-modules@6.3.0

## 6.2.0

### Patch Changes

- f035f0d: Use the documented public globals for internal UMD dependencies.
- Updated dependencies [2090ba7]
- Updated dependencies [133819f]
- Updated dependencies [f035f0d]
  - @wangeditor-next/basic-modules@6.2.0
  - @wangeditor-next/core@6.2.0

## 6.1.1

### Patch Changes

- @wangeditor-next/basic-modules@6.1.1
- @wangeditor-next/core@6.1.1

## 4.0.1

### Patch Changes

- 17638db: fix(release): allow compatible minor peer dependency versions

  Internal peer dependencies now use bounded compatible ranges instead of exact release versions.
  This prevents an editor or basic-modules minor release from unnecessarily forcing a major release of
  these unaffected packages.

## 4.0.0

### Patch Changes

- Updated dependencies [c9898cf]
- Updated dependencies [588b6d3]
  - @wangeditor-next/core@1.9.6
  - @wangeditor-next/basic-modules@3.1.0

## 3.0.3

### Patch Changes

- Updated dependencies [fbc644c]
  - @wangeditor-next/basic-modules@3.0.3

## 3.0.2

### Patch Changes

- a341fd2: chore: relax internal peer dependency ranges to reduce forced lockstep upgrades.
- Updated dependencies [a341fd2]
- Updated dependencies [5efc385]
  - @wangeditor-next/basic-modules@3.0.2
  - @wangeditor-next/core@1.9.2

## 3.0.1

### Patch Changes

- Updated dependencies [8a8ae86]
  - @wangeditor-next/core@1.9.1
  - @wangeditor-next/basic-modules@3.0.1

## 3.0.0

### Patch Changes

- f8d9577: Align Slate to `^0.124.0` across the monorepo to avoid mixed Slate type sources.
  - upgrade all internal `slate` dependency and peer dependency ranges from `^0.123.0` to `^0.124.0`
  - remove dual installation of `slate@0.123.x` and `slate@0.124.x` in workspace builds
  - fix `@wangeditor-next/yjs-for-react` build failures caused by cross-version Slate type incompatibilities

- 0459fb2: Upgrade the Uppy integration to v5 while keeping upload behavior compatible.
  - bump `@uppy/core` and `@uppy/xhr-upload` in `@wangeditor-next/editor` to `^5.0.0`
  - extend peer dependency ranges in `core`, `upload-image-module`, and `video-module` to support both Uppy v2 and v5
  - normalize upload header values to strings for stricter Uppy v5 XHR typings
  - add a guarded `AbortSignal.any` fallback for environments that do not implement it

- Updated dependencies [aa889ca]
- Updated dependencies [f8d9577]
- Updated dependencies [9a104c7]
- Updated dependencies [0459fb2]
- Updated dependencies [4743ff0]
- Updated dependencies [25e55b4]
- Updated dependencies [9b6631c]
  - @wangeditor-next/basic-modules@3.0.0
  - @wangeditor-next/core@1.9.0

## 2.0.5

### Patch Changes

- Updated dependencies [ef9d73d]
  - @wangeditor-next/core@1.8.5
  - @wangeditor-next/basic-modules@2.0.5

## 2.0.4

### Patch Changes

- Updated dependencies [6a0de8e]
- Updated dependencies [0b21edf]
- Updated dependencies [db75eaf]
- Updated dependencies [0c49afa]
- Updated dependencies [69125f8]
- Updated dependencies [dcf7a98]
- Updated dependencies [008047e]
  - @wangeditor-next/basic-modules@2.0.4
  - @wangeditor-next/core@1.8.4

## 2.0.3

### Patch Changes

- Updated dependencies [d311c7a]
- Updated dependencies [539e9f0]
- Updated dependencies [917fe92]
- Updated dependencies [c6c6c0b]
- Updated dependencies [647b74c]
- Updated dependencies [6641948]
- Updated dependencies [b2c0fa7]
- Updated dependencies [91dd27e]
- Updated dependencies [e90bd5b]
  - @wangeditor-next/core@1.8.3
  - @wangeditor-next/basic-modules@2.0.3

## 2.0.2

### Patch Changes

- Updated dependencies [38532c2]
  - @wangeditor-next/core@1.8.2
  - @wangeditor-next/basic-modules@2.0.2

## 2.0.1

### Patch Changes

- Updated dependencies [148253e]
- Updated dependencies [0c091d0]
  - @wangeditor-next/core@1.8.1
  - @wangeditor-next/basic-modules@2.0.1

## 2.0.0

### Minor Changes

- fe22817: feat(upload): add upload adapter layer with default uppy implementation

### Patch Changes

- Updated dependencies [fe22817]
- Updated dependencies [d51d961]
  - @wangeditor-next/core@1.8.0
  - @wangeditor-next/basic-modules@2.0.0

## 1.1.56

### Patch Changes

- Updated dependencies [b260572]
  - @wangeditor-next/core@1.7.51
  - @wangeditor-next/basic-modules@1.5.53

## 1.1.55

### Patch Changes

- Updated dependencies [2da282d]
- Updated dependencies [2c68112]
  - @wangeditor-next/core@1.7.50
  - @wangeditor-next/basic-modules@1.5.52

## 1.1.54

### Patch Changes

- Updated dependencies [00d1de8]
  - @wangeditor-next/core@1.7.49
  - @wangeditor-next/basic-modules@1.5.51

## 1.1.53

### Patch Changes

- Updated dependencies [2d02268]
  - @wangeditor-next/core@1.7.48
  - @wangeditor-next/basic-modules@1.5.50

## 1.1.52

### Patch Changes

- 5150062: Upgrade the Slate dependency line to `slate@^0.123.0` and `slate-history@^0.115.0`, and realign wangEditor's DOM bridge, selection sync, and composition handling with current Slate behavior.

  This release also fixes regressions around full-document delete normalization, selectionchange handling in `Document | ShadowRoot`, and related list / paste / image / code-block flows covered by the workspace E2E suite.

- Updated dependencies [f52436a]
- Updated dependencies [f6836b6]
- Updated dependencies [015c192]
- Updated dependencies [5150062]
  - @wangeditor-next/core@1.7.47
  - @wangeditor-next/basic-modules@1.5.49

## 1.1.51

### Patch Changes

- Updated dependencies [943a933]
- Updated dependencies [1a859f0]
- Updated dependencies [890a8b5]
- Updated dependencies [c10a734]
- Updated dependencies [c47ad92]
- Updated dependencies [56e2d9a]
- Updated dependencies [b9b8d94]
  - @wangeditor-next/core@1.7.46
  - @wangeditor-next/basic-modules@1.5.48

## 1.1.50

### Patch Changes

- Updated dependencies [6b823fa]
  - @wangeditor-next/basic-modules@1.5.47

## 1.1.49

### Patch Changes

- Updated dependencies [b6e16d5]
  - @wangeditor-next/basic-modules@1.5.46
  - @wangeditor-next/core@1.7.45

## 1.1.48

### Patch Changes

- 7808410: feat(table): 添加行拖动和调整高度功能
- Updated dependencies [fdd0544]
- Updated dependencies [e320246]
- Updated dependencies [7808410]
  - @wangeditor-next/core@1.7.45
  - @wangeditor-next/basic-modules@1.5.45

## 1.1.47

### Patch Changes

- Updated dependencies [f6e1fda]
  - @wangeditor-next/core@1.7.44
  - @wangeditor-next/basic-modules@1.5.44

## 1.1.46

### Patch Changes

- 06ebf22: feat(video-module、upload-image-module): customUpload添加eidtor实例为第三个参数（兼容），便于用户在使用customUpload时调用上传进度条
- Updated dependencies [06ebf22]
- Updated dependencies [ad751aa]
- Updated dependencies [ad751aa]
  - @wangeditor-next/core@1.7.43
  - @wangeditor-next/basic-modules@1.5.43

## 1.1.45

### Patch Changes

- Updated dependencies [a37ae4b]
- Updated dependencies [a37ae4b]
  - @wangeditor-next/basic-modules@1.5.42
  - @wangeditor-next/core@1.7.42

## 1.1.44

### Patch Changes

- a4b6fd8: chore: add rollup package link
- Updated dependencies [a4b6fd8]
  - @wangeditor-next/basic-modules@1.5.41
  - @wangeditor-next/core@1.7.41

## 1.1.43

### Patch Changes

- Updated dependencies [d000e3f]
  - @wangeditor-next/core@1.7.40
  - @wangeditor-next/basic-modules@1.5.40

## 1.1.42

### Patch Changes

- Updated dependencies [9e5955e]
- Updated dependencies [2b8635e]
  - @wangeditor-next/basic-modules@1.5.39
  - @wangeditor-next/core@1.7.39

## 1.1.41

### Patch Changes

- Updated dependencies [5e7bfdf]
  - @wangeditor-next/basic-modules@1.5.38
  - @wangeditor-next/core@1.7.38

## 1.1.40

### Patch Changes

- Updated dependencies [8c91da0]
  - @wangeditor-next/basic-modules@1.5.37
  - @wangeditor-next/core@1.7.37

## 1.1.39

### Patch Changes

- Updated dependencies [54e958e]
  - @wangeditor-next/core@1.7.36
  - @wangeditor-next/basic-modules@1.5.36

## 1.1.38

### Patch Changes

- Updated dependencies [e6f4533]
  - @wangeditor-next/core@1.7.35
  - @wangeditor-next/basic-modules@1.5.35

## 1.1.37

### Patch Changes

- Updated dependencies [1450d35]
  - @wangeditor-next/core@1.7.34
  - @wangeditor-next/basic-modules@1.5.34

## 1.1.36

### Patch Changes

- Updated dependencies [71397d4]
  - @wangeditor-next/core@1.7.33
  - @wangeditor-next/basic-modules@1.5.33

## 1.1.35

### Patch Changes

- Updated dependencies [c60e0e2]
  - @wangeditor-next/core@1.7.32
  - @wangeditor-next/basic-modules@1.5.32

## 1.1.34

### Patch Changes

- Updated dependencies [76fb46e]
  - @wangeditor-next/core@1.7.31
  - @wangeditor-next/basic-modules@1.5.31

## 1.1.33

### Patch Changes

- Updated dependencies [53fcee8]
  - @wangeditor-next/core@1.7.30
  - @wangeditor-next/basic-modules@1.5.30

## 1.1.32

### Patch Changes

- Updated dependencies [d1d8246]
  - @wangeditor-next/core@1.7.29
  - @wangeditor-next/basic-modules@1.5.29

## 1.1.31

### Patch Changes

- Updated dependencies [7225111]
  - @wangeditor-next/core@1.7.28
  - @wangeditor-next/basic-modules@1.5.28

## 1.1.30

### Patch Changes

- Updated dependencies [2099e64]
  - @wangeditor-next/core@1.7.27
  - @wangeditor-next/basic-modules@1.5.27

## 1.1.29

### Patch Changes

- Updated dependencies [8c762a9]
  - @wangeditor-next/basic-modules@1.5.26

## 1.1.28

### Patch Changes

- Updated dependencies [5fa2a72]
  - @wangeditor-next/core@1.7.26
  - @wangeditor-next/basic-modules@1.5.25

## 1.1.27

### Patch Changes

- Updated dependencies [5bbff78]
- Updated dependencies [7b80f5d]
  - @wangeditor-next/basic-modules@1.5.24
  - @wangeditor-next/core@1.7.25

## 1.1.26

### Patch Changes

- Updated dependencies [af6b10e]
  - @wangeditor-next/core@1.7.24
  - @wangeditor-next/basic-modules@1.5.23

## 1.1.25

### Patch Changes

- Updated dependencies [9fb698d]
  - @wangeditor-next/core@1.7.23
  - @wangeditor-next/basic-modules@1.5.22

## 1.1.24

### Patch Changes

- Updated dependencies [fa8b969]
  - @wangeditor-next/core@1.7.22
  - @wangeditor-next/basic-modules@1.5.21

## 1.1.23

### Patch Changes

- Updated dependencies [258e365]
  - @wangeditor-next/core@1.7.21
  - @wangeditor-next/basic-modules@1.5.20

## 1.1.22

### Patch Changes

- Updated dependencies [58022b2]
  - @wangeditor-next/core@1.7.20
  - @wangeditor-next/basic-modules@1.5.19

## 1.1.21

### Patch Changes

- Updated dependencies [85c2579]
  - @wangeditor-next/core@1.7.19
  - @wangeditor-next/basic-modules@1.5.18

## 1.1.20

### Patch Changes

- Updated dependencies [1e70838]
  - @wangeditor-next/core@1.7.18
  - @wangeditor-next/basic-modules@1.5.17

## 1.1.19

### Patch Changes

- Updated dependencies [f1848d5]
  - @wangeditor-next/core@1.7.17
  - @wangeditor-next/basic-modules@1.5.16

## 1.1.18

### Patch Changes

- Updated dependencies [a9982a5]
  - @wangeditor-next/core@1.7.16
  - @wangeditor-next/basic-modules@1.5.15

## 1.1.17

### Patch Changes

- Updated dependencies [dc5dea1]
  - @wangeditor-next/core@1.7.15
  - @wangeditor-next/basic-modules@1.5.14

## 1.1.16

### Patch Changes

- 3ed8ab9: perf: refactor upload type
- Updated dependencies [3ed8ab9]
  - @wangeditor-next/core@1.7.14
  - @wangeditor-next/basic-modules@1.5.13

## 1.1.15

### Patch Changes

- Updated dependencies [c18aa53]
  - @wangeditor-next/core@1.7.13
  - @wangeditor-next/basic-modules@1.5.12

## 1.1.14

### Patch Changes

- c0cfd9c: 254 在windows上搭建webview2或者electron客户端使用wangeditor和搜狗输入法执行特定步骤会出现异常
- Updated dependencies [c0cfd9c]
  - @wangeditor-next/basic-modules@1.5.11
  - @wangeditor-next/core@1.7.12

## 1.1.13

### Patch Changes

- ceeb138: fix path resolve warning
- Updated dependencies [ceeb138]
  - @wangeditor-next/basic-modules@1.5.10
  - @wangeditor-next/core@1.7.11

## 1.1.12

### Patch Changes

- Updated dependencies [3dbff77]
  - @wangeditor-next/core@1.7.10
  - @wangeditor-next/basic-modules@1.5.9

## 1.1.11

### Patch Changes

- c6fa96e: fix: upload multi files with maxNumberofFiles

## 1.1.10

### Patch Changes

- Updated dependencies [eea16b2]
  - @wangeditor-next/basic-modules@1.5.8
  - @wangeditor-next/core@1.7.9

## 1.1.9

### Patch Changes

- Updated dependencies [f111276]
  - @wangeditor-next/basic-modules@1.5.7
  - @wangeditor-next/core@1.7.8

## 1.1.8

### Patch Changes

- ac57da1: refactor test and build depts
- Updated dependencies [ac57da1]
  - @wangeditor-next/basic-modules@1.5.6
  - @wangeditor-next/core@1.7.7

## 1.1.7

### Patch Changes

- c7ef2d0: refactor by new eslint rule
- Updated dependencies [c7ef2d0]
  - @wangeditor-next/basic-modules@1.5.5
  - @wangeditor-next/core@1.7.6

## 1.1.6

### Patch Changes

- Updated dependencies [7d067a0]
  - @wangeditor-next/basic-modules@1.5.4
  - @wangeditor-next/core@1.7.5

## 1.1.5

### Patch Changes

- 52340bc: refactor workflow
- Updated dependencies [52340bc]
  - @wangeditor-next/basic-modules@1.5.3
  - @wangeditor-next/core@1.7.4

All notable changes to this project will be documented in this file.
See [Conventional Commits](https://conventionalcommits.org) for commit guidelines.

## [1.1.4](https://github.com/wangeditor-next/wangeditor-next/compare/@wangeditor-next/upload-image-module@1.1.3...@wangeditor-next/upload-image-module@1.1.4) (2024-08-29)

### Reverts

- Revert "chore: modify package publish config" ([7e2785e](https://github.com/wangeditor-next/wangeditor-next/commit/7e2785ede4512e19f8a337e745440e7bf9de2f30))

## [1.1.3](https://github.com/wangeditor-next/wangeditor-next/compare/@wangeditor-next/upload-image-module@1.1.2...@wangeditor-next/upload-image-module@1.1.3) (2024-08-25)

**Note:** Version bump only for package @wangeditor-next/upload-image-module

## [1.1.2](https://github.com/wangeditor-next/wangeditor-next/compare/@wangeditor-next/upload-image-module@1.1.1...@wangeditor-next/upload-image-module@1.1.2) (2024-08-03)

**Note:** Version bump only for package @wangeditor-next/upload-image-module

## [1.1.1](https://github.com/wangeditor-next/wangeditor-next/compare/@wangeditor-next/upload-image-module@1.1.0...@wangeditor-next/upload-image-module@1.1.1) (2024-06-22)

**Note:** Version bump only for package @wangeditor-next/upload-image-module

# 1.1.0 (2024-05-19)

### Bug Fixes

- 多图片上传 ([53fe915](https://github.com/wangeditor-next/wangeditor-next/commit/53fe915aa7d40f05e1e9446c7f26606c46832ff3))
- 更新各包之间依赖版本 ([75c552c](https://github.com/wangeditor-next/wangeditor-next/commit/75c552cc8ed54765bebb86a7ec5329a7fc79e85f))
- 上传图片 - base64 仍触发上传 + 超出 maxSize 的报错提醒 ([a1d469a](https://github.com/wangeditor-next/wangeditor-next/commit/a1d469accb7f87f8ea0282a1699d002aaaa4e79a))
- 图片上传，提示 ([3754012](https://github.com/wangeditor-next/wangeditor-next/commit/37540129dff1212c5ebfd4ca3f4d4e8def735e73))
- 修复 pnpm 安装 @wangeditor/editor 出现警告的问题 ([4087fbe](https://github.com/wangeditor-next/wangeditor-next/commit/4087fbee01c76bdd55e747a5e86c5e4a8d6a8353))
- 移除了每个包下的 publishConfig directory 配置 ([16559f0](https://github.com/wangeditor-next/wangeditor-next/commit/16559f052545c111318be760e64291a521bdcc65))
- 粘贴 excel ([5382a6e](https://github.com/wangeditor-next/wangeditor-next/commit/5382a6edab2d362c7be143b62e7dd21bea8a15ab))
- customInsert 不触发 onSuccess ([d6f4a1b](https://github.com/wangeditor-next/wangeditor-next/commit/d6f4a1b1494864b116a1310cce2d9e8632c92c6f))
- npm install error - basic-modules 相关 ([b85a0dc](https://github.com/wangeditor-next/wangeditor-next/commit/b85a0dcfaa15d69424d86a20255d6b9e8b28494f))
- rename es module filename ([1821d4e](https://github.com/wangeditor-next/wangeditor-next/commit/1821d4eef49e64efcb41b848849ca7a5e6472044))

### Features

- 上传图片 metaWithUrl ([2485157](https://github.com/wangeditor-next/wangeditor-next/commit/24851576a1dcc07b1a8931d17a147c3640222e85))
- 增加 enable disable API（删除 setConfig setMenuConfig API） ([984fc50](https://github.com/wangeditor-next/wangeditor-next/commit/984fc50520061fc34ea08f4136bdeb93dee46564))
- editor.showProgressBar ([51761d4](https://github.com/wangeditor-next/wangeditor-next/commit/51761d466ab3ef7c99e872954d4724ab51d8e28c))
- i18n ([c11b244](https://github.com/wangeditor-next/wangeditor-next/commit/c11b2440f91b99d40bca18b675c66a22b6e160c9))
- image menu - width 50% 100% ([f9b4c68](https://github.com/wangeditor-next/wangeditor-next/commit/f9b4c68dff3232b50491b07949c20eb4c18baa6b))
- image menu config ([bb18774](https://github.com/wangeditor-next/wangeditor-next/commit/bb187740e9703b4a76cde4f5e4d32ac714aa793a))
- upload image ([0a0564b](https://github.com/wangeditor-next/wangeditor-next/commit/0a0564bf14edd4dea6eb958e653272a9a216cec1))
- upload video ([ac8e6f8](https://github.com/wangeditor-next/wangeditor-next/commit/ac8e6f8b5258e593714676a6f6be359ba525833c))

## [1.0.2](https://github.com/wangeditor-next/wangeditor-next/compare/@wangeditor/upload-image-module@1.0.1...@wangeditor/upload-image-module@1.0.2) (2022-09-15)

### Bug Fixes

- customInsert 不触发 onSuccess ([d6f4a1b](https://github.com/wangeditor-next/wangeditor-next/commit/d6f4a1b1494864b116a1310cce2d9e8632c92c6f))

## 1.0.1 (2022-04-18)

### Bug Fixes

- 多图片上传 ([53fe915](https://github.com/wangeditor-next/wangeditor-next/commit/53fe915aa7d40f05e1e9446c7f26606c46832ff3))
- 更新各包之间依赖版本 ([75c552c](https://github.com/wangeditor-next/wangeditor-next/commit/75c552cc8ed54765bebb86a7ec5329a7fc79e85f))
- 上传图片 - base64 仍触发上传 + 超出 maxSize 的报错提醒 ([a1d469a](https://github.com/wangeditor-next/wangeditor-next/commit/a1d469accb7f87f8ea0282a1699d002aaaa4e79a))
- 图片上传，提示 ([3754012](https://github.com/wangeditor-next/wangeditor-next/commit/37540129dff1212c5ebfd4ca3f4d4e8def735e73))
- 修复 pnpm 安装 @wangeditor/editor 出现警告的问题 ([4087fbe](https://github.com/wangeditor-next/wangeditor-next/commit/4087fbee01c76bdd55e747a5e86c5e4a8d6a8353))
- 移除了每个包下的 publishConfig directory 配置 ([16559f0](https://github.com/wangeditor-next/wangeditor-next/commit/16559f052545c111318be760e64291a521bdcc65))
- 粘贴 excel ([5382a6e](https://github.com/wangeditor-next/wangeditor-next/commit/5382a6edab2d362c7be143b62e7dd21bea8a15ab))
- npm install error - basic-modules 相关 ([b85a0dc](https://github.com/wangeditor-next/wangeditor-next/commit/b85a0dcfaa15d69424d86a20255d6b9e8b28494f))
- rename es module filename ([1821d4e](https://github.com/wangeditor-next/wangeditor-next/commit/1821d4eef49e64efcb41b848849ca7a5e6472044))

### Features

- 上传图片 metaWithUrl ([2485157](https://github.com/wangeditor-next/wangeditor-next/commit/24851576a1dcc07b1a8931d17a147c3640222e85))
- 增加 enable disable API（删除 setConfig setMenuConfig API） ([984fc50](https://github.com/wangeditor-next/wangeditor-next/commit/984fc50520061fc34ea08f4136bdeb93dee46564))
- editor.showProgressBar ([51761d4](https://github.com/wangeditor-next/wangeditor-next/commit/51761d466ab3ef7c99e872954d4724ab51d8e28c))
- i18n ([c11b244](https://github.com/wangeditor-next/wangeditor-next/commit/c11b2440f91b99d40bca18b675c66a22b6e160c9))
- image menu - width 50% 100% ([f9b4c68](https://github.com/wangeditor-next/wangeditor-next/commit/f9b4c68dff3232b50491b07949c20eb4c18baa6b))
- image menu config ([bb18774](https://github.com/wangeditor-next/wangeditor-next/commit/bb187740e9703b4a76cde4f5e4d32ac714aa793a))
- upload image ([0a0564b](https://github.com/wangeditor-next/wangeditor-next/commit/0a0564bf14edd4dea6eb958e653272a9a216cec1))
- upload video ([ac8e6f8](https://github.com/wangeditor-next/wangeditor-next/commit/ac8e6f8b5258e593714676a6f6be359ba525833c))
