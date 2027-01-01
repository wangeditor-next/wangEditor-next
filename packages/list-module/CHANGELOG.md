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

- 3475c5b: Keep the Snabbdom JSX factory in published ESM and UMD builds. Fix `jsx is not defined` when rendering images with the float-image plugin or using the affected modules independently.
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

- a733b35: Allow table cells to contain block descendants such as paragraphs and lists while preserving legacy text-only cells through normalization and HTML round trips. Core now exposes HTML-to-content conversion and a composable initial-content transform hook for modules that need boundary migrations.
- Updated dependencies [a733b35]
  - @wangeditor-next/core@6.4.0

## 6.3.0

### Patch Changes

- Updated dependencies [8f210be]
  - @wangeditor-next/core@6.3.0

## 6.2.0

### Patch Changes

- 0f1fab8: Fix external HTML list pastes truncating the list and all following content.
- f035f0d: Use the documented public globals for internal UMD dependencies.
- Updated dependencies [2090ba7]
  - @wangeditor-next/core@6.2.0

## 6.1.1

### Patch Changes

- @wangeditor-next/core@6.1.1

## 3.1.0

### Minor Changes

- 17638db: feat(list): support semantic heading outline numbering for #912

  The numbered-list menu can turn headings into semantic outline items. It keeps the established
  `type: 'list-item'`, `ordered`, `level`, and text-child JSON shape, and adds optional
  `headingType`, `listMode: 'outline'`, and `listRestart` metadata. Headings render with derived
  outline markers, support continue/restart actions, and export as semantic `ol > li > hN` HTML.
  Existing list JSON and ordinary list HTML keep their historical behavior.

  `core` adds an optional module-level `htmlTransform` hook for serializers that need neighboring
  top-level blocks. `basic-modules` recognizes an outline item's optional heading metadata in the
  header menu.

## 3.0.4

### Patch Changes

- 96541bb: Remove monorepo-only imports from published declarations and expose subpath declaration mappings for
  TypeScript consumers using classic Node module resolution.
- Updated dependencies [96541bb]
  - @wangeditor-next/core@1.9.7

## 3.0.3

### Patch Changes

- 60910ab: Fix nested list HTML parsing so leading paragraph content inside list items is preserved before child lists.
- Updated dependencies [1e4c59f]
  - @wangeditor-next/core@1.9.5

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

- 6cb2513: feat(list): support ordered list `start` and `type` in list parsing, rendering, and HTML serialization.
- db75eaf: feat(list): add built-in lower-alpha ordered-list menu key (`numberedListLowerAlpha`) for issue 702.
- eac6814: Fix nested list import/export so standard HTML nesting is preserved. `li > ul/ol` structures are now parsed into list levels correctly, and list serialization outputs nested lists inside their parent `<li>` instead of sibling containers.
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

- d51d961: feat(csp): add class-based editor style output mode with strict policy controls

  Add a new `textStyleMode` editor config (`inline` by default, `class` optional).

  When `textStyleMode: 'class'`, style export/import/render paths for:
  - `color`, `bgColor`, `fontSize`, `fontFamily`
  - `textAlign`, `lineHeight`, `indent`

  now use deterministic class names with `data-w-e-*` attributes instead of inline styles.

  This preserves existing behavior by default while enabling stricter CSP deployments that avoid inline text style attributes.

  Add class-mode unknown-token controls:
  - `classStylePolicy`: `preserve-data` (default), `fallback-inline`, `strict`
  - `onClassStyleUnsupported`: callback for unsupported token reporting
  - `styleClassTokens`: register extra allowed tokens for class output

  Unknown class token behavior is now policy-driven instead of always generating classes. This prevents silent visual regressions and improves round-trip reliability.

  Also add CSP class-mode export support for:
  - basic `image` elem html export/parse
  - `video-module` video/iframe alignment and size export/parse
  - `list-module` list marker color export
  - `table-module` table/row/cell export/parse fallback (class/data attrs)
  - `plugin-float-image` export/parse

  These paths now avoid inline `style` attributes when `textStyleMode: 'class'` is enabled.

  For `list-module`, marker color class names are now `w-e-list-color-*` (instead of reusing basic module `w-e-color-*`) to remove implicit cross-package CSS coupling.

  For `table-module`, unsupported class-mode `border-style` values now follow `classStylePolicy`:
  - `preserve-data`: keep `data-w-e-border-line` only
  - `fallback-inline`: keep data and use inline `border-style`
  - `strict`: throw error

- Updated dependencies [fe22817]
- Updated dependencies [d51d961]
  - @wangeditor-next/core@1.8.0

## 1.1.58

### Patch Changes

- Updated dependencies [b260572]
  - @wangeditor-next/core@1.7.51

## 1.1.57

### Patch Changes

- Updated dependencies [2da282d]
- Updated dependencies [2c68112]
  - @wangeditor-next/core@1.7.50

## 1.1.56

### Patch Changes

- Updated dependencies [00d1de8]
  - @wangeditor-next/core@1.7.49

## 1.1.55

### Patch Changes

- Updated dependencies [2d02268]
  - @wangeditor-next/core@1.7.48

## 1.1.54

### Patch Changes

- 5150062: Upgrade the Slate dependency line to `slate@^0.123.0` and `slate-history@^0.115.0`, and realign wangEditor's DOM bridge, selection sync, and composition handling with current Slate behavior.

  This release also fixes regressions around full-document delete normalization, selectionchange handling in `Document | ShadowRoot`, and related list / paste / image / code-block flows covered by the workspace E2E suite.

- Updated dependencies [f52436a]
- Updated dependencies [f6836b6]
- Updated dependencies [015c192]
- Updated dependencies [5150062]
  - @wangeditor-next/core@1.7.47

## 1.1.53

### Patch Changes

- Updated dependencies [943a933]
- Updated dependencies [1a859f0]
- Updated dependencies [890a8b5]
- Updated dependencies [c10a734]
- Updated dependencies [c47ad92]
- Updated dependencies [56e2d9a]
  - @wangeditor-next/core@1.7.46

## 1.1.52

### Patch Changes

- d2a3191: fix(list-module): correctly handle deletion of nodes after a skip-level promotion(L1->L3)(#655)

## 1.1.51

### Patch Changes

- 7808410: feat(table): 添加行拖动和调整高度功能
- Updated dependencies [fdd0544]
- Updated dependencies [e320246]
- Updated dependencies [7808410]
  - @wangeditor-next/core@1.7.45

## 1.1.50

### Patch Changes

- Updated dependencies [f6e1fda]
  - @wangeditor-next/core@1.7.44

## 1.1.49

### Patch Changes

- Updated dependencies [06ebf22]
- Updated dependencies [ad751aa]
- Updated dependencies [ad751aa]
  - @wangeditor-next/core@1.7.43

## 1.1.48

### Patch Changes

- Updated dependencies [a37ae4b]
  - @wangeditor-next/core@1.7.42

## 1.1.47

### Patch Changes

- a4b6fd8: chore: add rollup package link
- Updated dependencies [a4b6fd8]
  - @wangeditor-next/core@1.7.41

## 1.1.46

### Patch Changes

- Updated dependencies [d000e3f]
  - @wangeditor-next/core@1.7.40

## 1.1.45

### Patch Changes

- Updated dependencies [2b8635e]
  - @wangeditor-next/core@1.7.39

## 1.1.44

### Patch Changes

- Updated dependencies [5e7bfdf]
  - @wangeditor-next/core@1.7.38

## 1.1.43

### Patch Changes

- Updated dependencies [8c91da0]
  - @wangeditor-next/core@1.7.37

## 1.1.42

### Patch Changes

- Updated dependencies [54e958e]
  - @wangeditor-next/core@1.7.36

## 1.1.41

### Patch Changes

- Updated dependencies [e6f4533]
  - @wangeditor-next/core@1.7.35

## 1.1.40

### Patch Changes

- Updated dependencies [1450d35]
  - @wangeditor-next/core@1.7.34

## 1.1.39

### Patch Changes

- Updated dependencies [71397d4]
  - @wangeditor-next/core@1.7.33

## 1.1.38

### Patch Changes

- Updated dependencies [c60e0e2]
  - @wangeditor-next/core@1.7.32

## 1.1.37

### Patch Changes

- Updated dependencies [76fb46e]
  - @wangeditor-next/core@1.7.31

## 1.1.36

### Patch Changes

- Updated dependencies [53fcee8]
  - @wangeditor-next/core@1.7.30

## 1.1.35

### Patch Changes

- Updated dependencies [d1d8246]
  - @wangeditor-next/core@1.7.29

## 1.1.34

### Patch Changes

- Updated dependencies [7225111]
  - @wangeditor-next/core@1.7.28

## 1.1.33

### Patch Changes

- Updated dependencies [2099e64]
  - @wangeditor-next/core@1.7.27

## 1.1.32

### Patch Changes

- Updated dependencies [5fa2a72]
  - @wangeditor-next/core@1.7.26

## 1.1.31

### Patch Changes

- Updated dependencies [7b80f5d]
  - @wangeditor-next/core@1.7.25

## 1.1.30

### Patch Changes

- Updated dependencies [af6b10e]
  - @wangeditor-next/core@1.7.24

## 1.1.29

### Patch Changes

- Updated dependencies [9fb698d]
  - @wangeditor-next/core@1.7.23

## 1.1.28

### Patch Changes

- Updated dependencies [fa8b969]
  - @wangeditor-next/core@1.7.22

## 1.1.27

### Patch Changes

- Updated dependencies [258e365]
  - @wangeditor-next/core@1.7.21

## 1.1.26

### Patch Changes

- Updated dependencies [58022b2]
  - @wangeditor-next/core@1.7.20

## 1.1.25

### Patch Changes

- Updated dependencies [85c2579]
  - @wangeditor-next/core@1.7.19

## 1.1.24

### Patch Changes

- Updated dependencies [1e70838]
  - @wangeditor-next/core@1.7.18

## 1.1.23

### Patch Changes

- Updated dependencies [f1848d5]
  - @wangeditor-next/core@1.7.17

## 1.1.22

### Patch Changes

- Updated dependencies [a9982a5]
  - @wangeditor-next/core@1.7.16

## 1.1.21

### Patch Changes

- dc5dea1: 253 图片无法回显行内元素包含行内元素无法解析
- Updated dependencies [dc5dea1]
  - @wangeditor-next/core@1.7.15

## 1.1.20

### Patch Changes

- 4ed7b28: fix(list): unified list editing and display UI

## 1.1.19

### Patch Changes

- Updated dependencies [3ed8ab9]
  - @wangeditor-next/core@1.7.14

## 1.1.18

### Patch Changes

- Updated dependencies [c18aa53]
  - @wangeditor-next/core@1.7.13

## 1.1.17

### Patch Changes

- c0cfd9c: 254 在windows上搭建webview2或者electron客户端使用wangeditor和搜狗输入法执行特定步骤会出现异常
- Updated dependencies [c0cfd9c]
  - @wangeditor-next/core@1.7.12

## 1.1.16

### Patch Changes

- ceeb138: fix path resolve warning
- Updated dependencies [ceeb138]
  - @wangeditor-next/core@1.7.11

## 1.1.15

### Patch Changes

- Updated dependencies [3dbff77]
  - @wangeditor-next/core@1.7.10

## 1.1.14

### Patch Changes

- Updated dependencies [eea16b2]
  - @wangeditor-next/core@1.7.9

## 1.1.13

### Patch Changes

- Updated dependencies [f111276]
  - @wangeditor-next/core@1.7.8

## 1.1.12

### Patch Changes

- ac57da1: refactor test and build depts
- Updated dependencies [ac57da1]
  - @wangeditor-next/core@1.7.7

## 1.1.11

### Patch Changes

- c7ef2d0: refactor by new eslint rule
- Updated dependencies [c7ef2d0]
  - @wangeditor-next/core@1.7.6

## 1.1.10

### Patch Changes

- Updated dependencies [7d067a0]
  - @wangeditor-next/core@1.7.5

## 1.1.9

### Patch Changes

- 52340bc: refactor workflow
- Updated dependencies [52340bc]
  - @wangeditor-next/core@1.7.4

All notable changes to this project will be documented in this file.
See [Conventional Commits](https://conventionalcommits.org) for commit guidelines.

## [1.1.8](https://github.com/wangeditor-next/wangeditor-next/compare/@wangeditor-next/list-module@1.1.7...@wangeditor-next/list-module@1.1.8) (2024-09-06)

### Bug Fixes

- **list:** add the function of getting list color ([ef8bebf](https://github.com/wangeditor-next/wangeditor-next/commit/ef8bebf7b5455162e06b8958fcd7cc2aaa886455))

## [1.1.7](https://github.com/wangeditor-next/wangeditor-next/compare/@wangeditor-next/list-module@1.1.6...@wangeditor-next/list-module@1.1.7) (2024-08-29)

### Reverts

- Revert "chore: modify package publish config" ([7e2785e](https://github.com/wangeditor-next/wangeditor-next/commit/7e2785ede4512e19f8a337e745440e7bf9de2f30))

## [1.1.6](https://github.com/wangeditor-next/wangeditor-next/compare/@wangeditor-next/list-module@1.1.5...@wangeditor-next/list-module@1.1.6) (2024-08-25)

**Note:** Version bump only for package @wangeditor-next/list-module

## [1.1.5](https://github.com/wangeditor-next/wangeditor-next/compare/@wangeditor-next/list-module@1.1.4...@wangeditor-next/list-module@1.1.5) (2024-08-03)

**Note:** Version bump only for package @wangeditor-next/list-module

## [1.1.4](https://github.com/wangeditor-next/wangeditor-next/compare/@wangeditor-next/list-module@1.1.4-alpha.0...@wangeditor-next/list-module@1.1.4) (2024-07-27)

### Reverts

- Revert "chore(release): publish" ([64b047f](https://github.com/wangeditor-next/wangeditor-next/commit/64b047f9ec1ff499d5ca6c6063f410f49fd779ba))

## [1.1.3](https://github.com/wangeditor-next/wangeditor-next/compare/@wangeditor-next/list-module@1.1.1...@wangeditor-next/list-module@1.1.3) (2024-07-15)

### Performance Improvements

- **list module:** rewrite list module insertBreak ([cdf2154](https://github.com/wangeditor-next/wangeditor-next/commit/cdf2154dba4e92669f6211e6ac375f2a026fd58d))

## [1.1.2](https://github.com/wangeditor-next/wangeditor-next/compare/@wangeditor-next/list-module@1.1.1...@wangeditor-next/list-module@1.1.2) (2024-07-14)

### Performance Improvements

- **list module:** rewrite list module insertBreak ([cdf2154](https://github.com/wangeditor-next/wangeditor-next/commit/cdf2154dba4e92669f6211e6ac375f2a026fd58d))

## [1.1.1](https://github.com/wangeditor-next/wangeditor-next/compare/@wangeditor-next/list-module@1.1.0...@wangeditor-next/list-module@1.1.1) (2024-06-22)

**Note:** Version bump only for package @wangeditor-next/list-module

# 1.1.0 (2024-05-19)

### Bug Fixes

- ** list-module issue 5821:** ol ul list 嵌套 编辑区及 HTML 没有正确展示 bug ([03ca992](https://github.com/wangeditor-next/wangeditor-next/commit/03ca992636a594b58ed1e09d29c59d86f1330c60))
- 更新各包之间依赖版本 ([75c552c](https://github.com/wangeditor-next/wangeditor-next/commit/75c552cc8ed54765bebb86a7ec5329a7fc79e85f))
- 两个 list 时回车报错 ([1aebf49](https://github.com/wangeditor-next/wangeditor-next/commit/1aebf492d2ab0c79b602b4902a87bcd2ec0f8587))
- 修复 pnpm 安装 @wangeditor/editor 出现警告的问题 ([4087fbe](https://github.com/wangeditor-next/wangeditor-next/commit/4087fbee01c76bdd55e747a5e86c5e4a8d6a8353))
- 修复列表为editor第一个节点无法删除问题 ([793d252](https://github.com/wangeditor-next/wangeditor-next/commit/793d25239921c89e7721a4c57466128099388b7e))
- 移除了每个包下的 publishConfig directory 配置 ([16559f0](https://github.com/wangeditor-next/wangeditor-next/commit/16559f052545c111318be760e64291a521bdcc65))
- 优化 custom-types.d.ts 中类型声明，修复测试文件 ts 报错 ([3a6c455](https://github.com/wangeditor-next/wangeditor-next/commit/3a6c4553245bc734dae1e17d605af389971782a2))
- list - disabled ([a6c1083](https://github.com/wangeditor-next/wangeditor-next/commit/a6c1083a38da888526587180e5de0a4c8129d866))
- list 无法设置line-height ([6545d06](https://github.com/wangeditor-next/wangeditor-next/commit/6545d065f2fa1c664860cbf35f3628df8227f31e))
- list check ([e4c076f](https://github.com/wangeditor-next/wangeditor-next/commit/e4c076fb1ea98bef868f6ab6b862d9b6d6623307))
- list-item - 遇到 style 是 toHtml 出错 ([9854308](https://github.com/wangeditor-next/wangeditor-next/commit/98543083a1cb09207aceb2a4d8f3c1ce020b106d))
- parse html - 有些 elem children 需要过滤 ([63cbb80](https://github.com/wangeditor-next/wangeditor-next/commit/63cbb804c8c7a778a4ee1f4ba8717a11b4b6b5a3))
- rename es module filename ([1821d4e](https://github.com/wangeditor-next/wangeditor-next/commit/1821d4eef49e64efcb41b848849ca7a5e6472044))
- table - elemToHtml ([e36e609](https://github.com/wangeditor-next/wangeditor-next/commit/e36e6092ef721723169afc8bf0560a47ac9f4dfc))

### Features

- basic text paste ([f0a5b98](https://github.com/wangeditor-next/wangeditor-next/commit/f0a5b980c95fa1e2fc59a898c6e0d0723c276c28))
- i18n ([c11b244](https://github.com/wangeditor-next/wangeditor-next/commit/c11b2440f91b99d40bca18b675c66a22b6e160c9))
- parse html ([2a5eace](https://github.com/wangeditor-next/wangeditor-next/commit/2a5eace00f33cded50b68e8164748ec2480213fd))
- toHtml 机制 ([1c4d872](https://github.com/wangeditor-next/wangeditor-next/commit/1c4d8729f84aaab6a448f23064b34a20596305e9))
- upload video ([ac8e6f8](https://github.com/wangeditor-next/wangeditor-next/commit/ac8e6f8b5258e593714676a6f6be359ba525833c))

## [1.0.5](https://github.com/wangeditor-next/wangeditor-next/compare/@wangeditor/list-module@1.0.4...@wangeditor/list-module@1.0.5) (2022-09-27)

### Bug Fixes

- list-item - 遇到 style 是 toHtml 出错 ([9854308](https://github.com/wangeditor-next/wangeditor-next/commit/98543083a1cb09207aceb2a4d8f3c1ce020b106d))

## [1.0.4](https://github.com/wangeditor-next/wangeditor-next/compare/@wangeditor/list-module@1.0.3...@wangeditor/list-module@1.0.4) (2022-09-27)

**Note:** Version bump only for package @wangeditor/list-module
