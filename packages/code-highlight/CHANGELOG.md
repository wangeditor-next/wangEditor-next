# Change Log

## 6.7.6

### Patch Changes

- @wangeditor-next/core@6.7.6

## 6.7.5

### Patch Changes

- Updated dependencies [c0c5545]
  - @wangeditor-next/core@6.7.5

## 6.7.4

### Patch Changes

- Updated dependencies [fa9fe8f]
  - @wangeditor-next/core@6.7.4

## 6.7.3

### Patch Changes

- Updated dependencies [c58cc04]
- Updated dependencies [5c3b313]
  - @wangeditor-next/core@6.7.3

## 6.7.2

### Patch Changes

- Updated dependencies [c2f4f4b]
- Updated dependencies [39aeabf]
  - @wangeditor-next/core@6.7.2

## 6.7.1

### Patch Changes

- @wangeditor-next/core@6.7.1

## 6.7.0

### Patch Changes

- Updated dependencies [f4df904]
  - @wangeditor-next/core@6.7.0

## 6.6.2

### Patch Changes

- Updated dependencies [4b3a864]
  - @wangeditor-next/core@6.6.2

## 6.6.1

### Patch Changes

- Updated dependencies [3475c5b]
  - @wangeditor-next/core@6.6.1

## 6.6.0

### Patch Changes

- Updated dependencies [e8de811]
- Updated dependencies [e64ae80]
  - @wangeditor-next/core@6.6.0

## 6.5.2

### Patch Changes

- Updated dependencies [3d19733]
  - @wangeditor-next/core@6.5.2

## 6.5.1

### Patch Changes

- Updated dependencies [390a68f]
  - @wangeditor-next/core@6.5.1

## 6.5.0

### Minor Changes

- 527fcba: Modernize the workspace toolchain and expand Slate support to ^0.124.0 || ^0.126.2 while retaining the existing Vue, React, Uppy, Yjs and Snabbdom consumer peer ranges. Keep the release in the 6.x product line without a content-schema migration.

  The Vue adapter keeps Vue 3.0-compatible runtime helpers and declarations, and table resize flags retain their nullable public types. Uppy 6 and i18next 26 are deferred; the full editor continues to use Uppy 5 and i18next 23. Development tooling and collaboration demos use the newer Vite, Vitest, TypeScript, React, Vue, Yjs, y-websocket and UnoCSS integrations. See docs/dependency-modernization.md for supported versions, validation and rollback.

### Patch Changes

- Updated dependencies [0421701]
- Updated dependencies [527fcba]
- Updated dependencies [80d52cb]
  - @wangeditor-next/core@6.5.0

## 6.4.3

### Patch Changes

- 0835b1a: Replace the remaining package Rollup builds with tsdown/Rolldown while preserving ESM, UMD, CSS, multi-entry, and declaration entrypoints.
- Updated dependencies [0835b1a]
  - @wangeditor-next/core@6.4.3

## 6.4.2

### Patch Changes

- Updated dependencies [12f4986]
  - @wangeditor-next/core@6.4.2

## 6.4.1

### Patch Changes

- @wangeditor-next/core@6.4.1

## 6.4.0

### Patch Changes

- Updated dependencies [a733b35]
  - @wangeditor-next/core@6.4.0

## 6.3.0

### Patch Changes

- Updated dependencies [8f210be]
  - @wangeditor-next/core@6.3.0

## 6.2.0

### Patch Changes

- f035f0d: Use the documented public globals for internal UMD dependencies.
- Updated dependencies [2090ba7]
  - @wangeditor-next/core@6.2.0

## 6.1.1

### Patch Changes

- @wangeditor-next/core@6.1.1

## 3.0.2

### Patch Changes

- a341fd2: chore: relax internal peer dependency ranges to reduce forced lockstep upgrades.
- Updated dependencies [5efc385]
  - @wangeditor-next/core@1.9.2

## 3.0.1

### Patch Changes

- Updated dependencies [8a8ae86]
  - @wangeditor-next/core@1.9.1

## 3.0.0

### Patch Changes

- f8d9577: Align Slate to `^0.124.0` across the monorepo to avoid mixed Slate type sources.
  - upgrade all internal `slate` dependency and peer dependency ranges from `^0.123.0` to `^0.124.0`
  - remove dual installation of `slate@0.123.x` and `slate@0.124.x` in workspace builds
  - fix `@wangeditor-next/yjs-for-react` build failures caused by cross-version Slate type incompatibilities

- Updated dependencies [f8d9577]
- Updated dependencies [9a104c7]
- Updated dependencies [0459fb2]
- Updated dependencies [4743ff0]
- Updated dependencies [25e55b4]
  - @wangeditor-next/core@1.9.0

## 2.0.5

### Patch Changes

- Updated dependencies [ef9d73d]
  - @wangeditor-next/core@1.8.5

## 2.0.4

### Patch Changes

- Updated dependencies [0b21edf]
- Updated dependencies [db75eaf]
- Updated dependencies [69125f8]
- Updated dependencies [dcf7a98]
- Updated dependencies [008047e]
  - @wangeditor-next/core@1.8.4

## 2.0.3

### Patch Changes

- Updated dependencies [d311c7a]
- Updated dependencies [539e9f0]
- Updated dependencies [647b74c]
- Updated dependencies [6641948]
- Updated dependencies [b2c0fa7]
- Updated dependencies [91dd27e]
- Updated dependencies [e90bd5b]
  - @wangeditor-next/core@1.8.3

## 2.0.2

### Patch Changes

- Updated dependencies [38532c2]
  - @wangeditor-next/core@1.8.2

## 2.0.1

### Patch Changes

- Updated dependencies [148253e]
- Updated dependencies [0c091d0]
  - @wangeditor-next/core@1.8.1

## 2.0.0

### Patch Changes

- Updated dependencies [fe22817]
- Updated dependencies [d51d961]
  - @wangeditor-next/core@1.8.0

## 1.3.49

### Patch Changes

- Updated dependencies [b260572]
  - @wangeditor-next/core@1.7.51

## 1.3.48

### Patch Changes

- Updated dependencies [2da282d]
- Updated dependencies [2c68112]
  - @wangeditor-next/core@1.7.50

## 1.3.47

### Patch Changes

- Updated dependencies [00d1de8]
  - @wangeditor-next/core@1.7.49

## 1.3.46

### Patch Changes

- Updated dependencies [2d02268]
  - @wangeditor-next/core@1.7.48

## 1.3.45

### Patch Changes

- 5150062: Upgrade the Slate dependency line to `slate@^0.123.0` and `slate-history@^0.115.0`, and realign wangEditor's DOM bridge, selection sync, and composition handling with current Slate behavior.

  This release also fixes regressions around full-document delete normalization, selectionchange handling in `Document | ShadowRoot`, and related list / paste / image / code-block flows covered by the workspace E2E suite.

- Updated dependencies [f52436a]
- Updated dependencies [f6836b6]
- Updated dependencies [015c192]
- Updated dependencies [5150062]
  - @wangeditor-next/core@1.7.47

## 1.3.44

### Patch Changes

- Updated dependencies [943a933]
- Updated dependencies [1a859f0]
- Updated dependencies [890a8b5]
- Updated dependencies [c10a734]
- Updated dependencies [c47ad92]
- Updated dependencies [56e2d9a]
  - @wangeditor-next/core@1.7.46

## 1.3.43

### Patch Changes

- b6e16d5: chore(styles): 移除 code-block.less 中的样式，转移至 code-highlight 模块以避免重复，同时更新相关导入路径
  - @wangeditor-next/core@1.7.45

## 1.3.42

### Patch Changes

- 7808410: feat(table): 添加行拖动和调整高度功能
- Updated dependencies [fdd0544]
- Updated dependencies [e320246]
- Updated dependencies [7808410]
  - @wangeditor-next/core@1.7.45

## 1.3.41

### Patch Changes

- Updated dependencies [f6e1fda]
  - @wangeditor-next/core@1.7.44

## 1.3.40

### Patch Changes

- Updated dependencies [06ebf22]
- Updated dependencies [ad751aa]
- Updated dependencies [ad751aa]
  - @wangeditor-next/core@1.7.43

## 1.3.39

### Patch Changes

- Updated dependencies [a37ae4b]
  - @wangeditor-next/core@1.7.42

## 1.3.38

### Patch Changes

- a4b6fd8: chore: add rollup package link
- Updated dependencies [a4b6fd8]
  - @wangeditor-next/core@1.7.41

## 1.3.37

### Patch Changes

- Updated dependencies [d000e3f]
  - @wangeditor-next/core@1.7.40

## 1.3.36

### Patch Changes

- Updated dependencies [2b8635e]
  - @wangeditor-next/core@1.7.39

## 1.3.35

### Patch Changes

- Updated dependencies [5e7bfdf]
  - @wangeditor-next/core@1.7.38

## 1.3.34

### Patch Changes

- Updated dependencies [8c91da0]
  - @wangeditor-next/core@1.7.37

## 1.3.33

### Patch Changes

- Updated dependencies [54e958e]
  - @wangeditor-next/core@1.7.36

## 1.3.32

### Patch Changes

- Updated dependencies [e6f4533]
  - @wangeditor-next/core@1.7.35

## 1.3.31

### Patch Changes

- Updated dependencies [1450d35]
  - @wangeditor-next/core@1.7.34

## 1.3.30

### Patch Changes

- Updated dependencies [71397d4]
  - @wangeditor-next/core@1.7.33

## 1.3.29

### Patch Changes

- Updated dependencies [c60e0e2]
  - @wangeditor-next/core@1.7.32

## 1.3.28

### Patch Changes

- Updated dependencies [76fb46e]
  - @wangeditor-next/core@1.7.31

## 1.3.27

### Patch Changes

- Updated dependencies [53fcee8]
  - @wangeditor-next/core@1.7.30

## 1.3.26

### Patch Changes

- Updated dependencies [d1d8246]
  - @wangeditor-next/core@1.7.29

## 1.3.25

### Patch Changes

- Updated dependencies [7225111]
  - @wangeditor-next/core@1.7.28

## 1.3.24

### Patch Changes

- Updated dependencies [2099e64]
  - @wangeditor-next/core@1.7.27

## 1.3.23

### Patch Changes

- Updated dependencies [5fa2a72]
  - @wangeditor-next/core@1.7.26

## 1.3.22

### Patch Changes

- Updated dependencies [7b80f5d]
  - @wangeditor-next/core@1.7.25

## 1.3.21

### Patch Changes

- Updated dependencies [af6b10e]
  - @wangeditor-next/core@1.7.24

## 1.3.20

### Patch Changes

- Updated dependencies [9fb698d]
  - @wangeditor-next/core@1.7.23

## 1.3.19

### Patch Changes

- Updated dependencies [fa8b969]
  - @wangeditor-next/core@1.7.22

## 1.3.18

### Patch Changes

- Updated dependencies [258e365]
  - @wangeditor-next/core@1.7.21

## 1.3.17

### Patch Changes

- Updated dependencies [58022b2]
  - @wangeditor-next/core@1.7.20

## 1.3.16

### Patch Changes

- Updated dependencies [85c2579]
  - @wangeditor-next/core@1.7.19

## 1.3.15

### Patch Changes

- Updated dependencies [1e70838]
  - @wangeditor-next/core@1.7.18

## 1.3.14

### Patch Changes

- Updated dependencies [f1848d5]
  - @wangeditor-next/core@1.7.17

## 1.3.13

### Patch Changes

- Updated dependencies [a9982a5]
  - @wangeditor-next/core@1.7.16

## 1.3.12

### Patch Changes

- Updated dependencies [dc5dea1]
  - @wangeditor-next/core@1.7.15

## 1.3.11

### Patch Changes

- Updated dependencies [3ed8ab9]
  - @wangeditor-next/core@1.7.14

## 1.3.10

### Patch Changes

- Updated dependencies [c18aa53]
  - @wangeditor-next/core@1.7.13

## 1.3.9

### Patch Changes

- c0cfd9c: 254 在windows上搭建webview2或者electron客户端使用wangeditor和搜狗输入法执行特定步骤会出现异常
- Updated dependencies [c0cfd9c]
  - @wangeditor-next/core@1.7.12

## 1.3.8

### Patch Changes

- ceeb138: fix path resolve warning
- Updated dependencies [ceeb138]
  - @wangeditor-next/core@1.7.11

## 1.3.7

### Patch Changes

- Updated dependencies [3dbff77]
  - @wangeditor-next/core@1.7.10

## 1.3.6

### Patch Changes

- Updated dependencies [eea16b2]
  - @wangeditor-next/core@1.7.9

## 1.3.5

### Patch Changes

- f111276: Fix test error
- Updated dependencies [f111276]
  - @wangeditor-next/core@1.7.8

## 1.3.4

### Patch Changes

- ac57da1: refactor test and build depts
- Updated dependencies [ac57da1]
  - @wangeditor-next/core@1.7.7

## 1.3.3

### Patch Changes

- c7ef2d0: refactor by new eslint rule
- Updated dependencies [c7ef2d0]
  - @wangeditor-next/core@1.7.6

## 1.3.2

### Patch Changes

- Updated dependencies [7d067a0]
  - @wangeditor-next/core@1.7.5

## 1.3.1

### Patch Changes

- 52340bc: refactor workflow
- Updated dependencies [52340bc]
  - @wangeditor-next/core@1.7.4

All notable changes to this project will be documented in this file.
See [Conventional Commits](https://conventionalcommits.org) for commit guidelines.

# [1.3.0](https://github.com/wangeditor-next/wangeditor-next/compare/@wangeditor-next/code-highlight@1.2.4...@wangeditor-next/code-highlight@1.3.0) (2024-09-06)

### Features

- **code select lang:** add default select lang ([#157](https://github.com/wangeditor-next/wangeditor-next/issues/157)) ([2e91f8e](https://github.com/wangeditor-next/wangeditor-next/commit/2e91f8eb44f9c49fa431b11a5412555d3ef7b1cb))

## [1.2.4](https://github.com/wangeditor-next/wangeditor-next/compare/@wangeditor-next/code-highlight@1.2.3...@wangeditor-next/code-highlight@1.2.4) (2024-08-29)

### Reverts

- Revert "chore: modify package publish config" ([7e2785e](https://github.com/wangeditor-next/wangeditor-next/commit/7e2785ede4512e19f8a337e745440e7bf9de2f30))

## [1.2.3](https://github.com/wangeditor-next/wangeditor-next/compare/@wangeditor-next/code-highlight@1.2.2...@wangeditor-next/code-highlight@1.2.3) (2024-08-25)

**Note:** Version bump only for package @wangeditor-next/code-highlight

## [1.2.2](https://github.com/wangeditor-next/wangeditor-next/compare/@wangeditor-next/code-highlight@1.2.1...@wangeditor-next/code-highlight@1.2.2) (2024-08-18)

**Note:** Version bump only for package @wangeditor-next/code-highlight

## [1.2.1](https://github.com/wangeditor-next/wangeditor-next/compare/@wangeditor-next/code-highlight@1.2.0...@wangeditor-next/code-highlight@1.2.1) (2024-06-22)

**Note:** Version bump only for package @wangeditor-next/code-highlight

# [1.2.0](https://github.com/wangeditor-next/wangeditor-next/compare/@wangeditor-next/code-highlight@1.1.0...@wangeditor-next/code-highlight@1.2.0) (2024-05-30)

### Features

- ** issue 5872 :** 文本高亮添加 abap 支持 ([cbb0524](https://github.com/wangeditor-next/wangeditor-next/commit/cbb05248968b3a9994979c595c23dbdc7c378b7e))

# 1.1.0 (2024-05-19)

### Bug Fixes

- 代码块 - 增加 lua groovy 语言 ([ef4f62a](https://github.com/wangeditor-next/wangeditor-next/commit/ef4f62a876e95995f7c8f6f41d8d44b2505dd5f6))
- 更新各包之间依赖版本 ([75c552c](https://github.com/wangeditor-next/wangeditor-next/commit/75c552cc8ed54765bebb86a7ec5329a7fc79e85f))
- 修复 pnpm 安装 @wangeditor/editor 出现警告的问题 ([4087fbe](https://github.com/wangeditor-next/wangeditor-next/commit/4087fbee01c76bdd55e747a5e86c5e4a8d6a8353))
- 移除了每个包下的 publishConfig directory 配置 ([16559f0](https://github.com/wangeditor-next/wangeditor-next/commit/16559f052545c111318be760e64291a521bdcc65))
- 粘贴 <code> 代码块出错 ([fc44d9f](https://github.com/wangeditor-next/wangeditor-next/commit/fc44d9ff36cb9566d9dc5490b4be14f2e5bd3f3c))
- issue 4308 - 自定义字号、字体无法回显 ([ad38b8c](https://github.com/wangeditor-next/wangeditor-next/commit/ad38b8ce6dbcff1d65785c8d6701238ad351f562))
- rename es module filename ([1821d4e](https://github.com/wangeditor-next/wangeditor-next/commit/1821d4eef49e64efcb41b848849ca7a5e6472044))
- table - elemToHtml ([e36e609](https://github.com/wangeditor-next/wangeditor-next/commit/e36e6092ef721723169afc8bf0560a47ac9f4dfc))

### Features

- code highlight ([42b2f8d](https://github.com/wangeditor-next/wangeditor-next/commit/42b2f8d192e2433593c11ad0b8424737f6cffb58))
- i18n ([c11b244](https://github.com/wangeditor-next/wangeditor-next/commit/c11b2440f91b99d40bca18b675c66a22b6e160c9))
- parse html ([2a5eace](https://github.com/wangeditor-next/wangeditor-next/commit/2a5eace00f33cded50b68e8164748ec2480213fd))
- toHtml 机制 ([1c4d872](https://github.com/wangeditor-next/wangeditor-next/commit/1c4d8729f84aaab6a448f23064b34a20596305e9))
- upload video ([ac8e6f8](https://github.com/wangeditor-next/wangeditor-next/commit/ac8e6f8b5258e593714676a6f6be359ba525833c))

## [1.0.3](https://github.com/wangeditor-next/wangeditor-next/compare/@wangeditor/code-highlight@1.0.2...@wangeditor/code-highlight@1.0.3) (2022-09-14)

### Bug Fixes

- 代码块 - 增加 lua groovy 语言 ([ef4f62a](https://github.com/wangeditor-next/wangeditor-next/commit/ef4f62a876e95995f7c8f6f41d8d44b2505dd5f6))

## [1.0.2](https://github.com/wangeditor-next/wangeditor-next/compare/@wangeditor/code-highlight@1.0.1...@wangeditor/code-highlight@1.0.2) (2022-06-02)

### Bug Fixes

- issue 4308 - 自定义字号、字体无法回显 ([ad38b8c](https://github.com/wangeditor-next/wangeditor-next/commit/ad38b8ce6dbcff1d65785c8d6701238ad351f562))

## 1.0.1 (2022-04-18)

### Bug Fixes

- 更新各包之间依赖版本 ([75c552c](https://github.com/wangeditor-next/wangeditor-next/commit/75c552cc8ed54765bebb86a7ec5329a7fc79e85f))
- 修复 pnpm 安装 @wangeditor/editor 出现警告的问题 ([4087fbe](https://github.com/wangeditor-next/wangeditor-next/commit/4087fbee01c76bdd55e747a5e86c5e4a8d6a8353))
- 移除了每个包下的 publishConfig directory 配置 ([16559f0](https://github.com/wangeditor-next/wangeditor-next/commit/16559f052545c111318be760e64291a521bdcc65))
- 粘贴 <code> 代码块出错 ([fc44d9f](https://github.com/wangeditor-next/wangeditor-next/commit/fc44d9ff36cb9566d9dc5490b4be14f2e5bd3f3c))
- rename es module filename ([1821d4e](https://github.com/wangeditor-next/wangeditor-next/commit/1821d4eef49e64efcb41b848849ca7a5e6472044))
- table - elemToHtml ([e36e609](https://github.com/wangeditor-next/wangeditor-next/commit/e36e6092ef721723169afc8bf0560a47ac9f4dfc))

### Features

- code highlight ([42b2f8d](https://github.com/wangeditor-next/wangeditor-next/commit/42b2f8d192e2433593c11ad0b8424737f6cffb58))
- i18n ([c11b244](https://github.com/wangeditor-next/wangeditor-next/commit/c11b2440f91b99d40bca18b675c66a22b6e160c9))
- parse html ([2a5eace](https://github.com/wangeditor-next/wangeditor-next/commit/2a5eace00f33cded50b68e8164748ec2480213fd))
- toHtml 机制 ([1c4d872](https://github.com/wangeditor-next/wangeditor-next/commit/1c4d8729f84aaab6a448f23064b34a20596305e9))
- upload video ([ac8e6f8](https://github.com/wangeditor-next/wangeditor-next/commit/ac8e6f8b5258e593714676a6f6be359ba525833c))
