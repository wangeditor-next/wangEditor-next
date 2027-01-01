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

### Minor Changes

- f4df904: Support more `<video>` attributes. Video elements now keep `autoplay`, `loop`, `muted`, `playsinline`, `preload`, `controlslist` and `disablepictureinpicture` through `setHtml`/paste parsing, editor rendering and `getHtml`, and the new opt-in `MENU_CONF.insertVideo.attributes` option sets them on newly inserted and uploaded videos. Unsupported values are ignored, the editor does not autoplay videos while editing, and nothing changes when the option is not set.

### Patch Changes

- ac88009: 修复视频复制到外部编辑器时丢失 `autoplay` 和 `muted` 属性的问题。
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

- 80d52cb: Bundle and resolve Nano ID 5.1.16 or newer to include fixes for invalid-size denial of service and integer overflow. Retain the existing ^5.0.0 modular peer contract and no-argument ID generation API; modular consumers should update their installed Nano ID to the patched version.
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

- 85dbfdd: Allow table cells to preserve and accept video and code-block content while rejecting unsupported custom blocks and nested tables.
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

## 4.0.0

### Major Changes

- 588b6d3: Redesign built-in video alignment as explicit block-media layout. Video nodes now use
  `align: 'left' | 'center' | 'right'`, render and export through a responsive flex-based `<figure>`,
  and expose dedicated alignment controls in the video hoverbar. Legacy `text-align` HTML remains
  importable and is migrated to the new media alignment model.

### Patch Changes

- Updated dependencies [c9898cf]
  - @wangeditor-next/core@1.9.6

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

- 0459fb2: Upgrade the Uppy integration to v5 while keeping upload behavior compatible.
  - bump `@uppy/core` and `@uppy/xhr-upload` in `@wangeditor-next/editor` to `^5.0.0`
  - extend peer dependency ranges in `core`, `upload-image-module`, and `video-module` to support both Uppy v2 and v5
  - normalize upload header values to strings for stricter Uppy v5 XHR typings
  - add a guarded `AbortSignal.any` fallback for environments that do not implement it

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

- 917fe92: Allow image and video insert/upload menus to stay enabled when the cursor is inside a list item.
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

### Minor Changes

- fe22817: feat(upload): add upload adapter layer with default uppy implementation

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

## 1.3.57

### Patch Changes

- Updated dependencies [b260572]
  - @wangeditor-next/core@1.7.51

## 1.3.56

### Patch Changes

- Updated dependencies [2da282d]
- Updated dependencies [2c68112]
  - @wangeditor-next/core@1.7.50

## 1.3.55

### Patch Changes

- Updated dependencies [00d1de8]
  - @wangeditor-next/core@1.7.49

## 1.3.54

### Patch Changes

- Updated dependencies [2d02268]
  - @wangeditor-next/core@1.7.48

## 1.3.53

### Patch Changes

- 5150062: Upgrade the Slate dependency line to `slate@^0.123.0` and `slate-history@^0.115.0`, and realign wangEditor's DOM bridge, selection sync, and composition handling with current Slate behavior.

  This release also fixes regressions around full-document delete normalization, selectionchange handling in `Document | ShadowRoot`, and related list / paste / image / code-block flows covered by the workspace E2E suite.

- Updated dependencies [f52436a]
- Updated dependencies [f6836b6]
- Updated dependencies [015c192]
- Updated dependencies [5150062]
  - @wangeditor-next/core@1.7.47

## 1.3.52

### Patch Changes

- Updated dependencies [943a933]
- Updated dependencies [1a859f0]
- Updated dependencies [890a8b5]
- Updated dependencies [c10a734]
- Updated dependencies [c47ad92]
- Updated dependencies [56e2d9a]
  - @wangeditor-next/core@1.7.46

## 1.3.51

### Patch Changes

- 7808410: feat(table): 添加行拖动和调整高度功能
- Updated dependencies [fdd0544]
- Updated dependencies [e320246]
- Updated dependencies [7808410]
  - @wangeditor-next/core@1.7.45

## 1.3.50

### Patch Changes

- Updated dependencies [f6e1fda]
  - @wangeditor-next/core@1.7.44

## 1.3.49

### Patch Changes

- 06ebf22: feat(video-module、upload-image-module): customUpload添加eidtor实例为第三个参数（兼容），便于用户在使用customUpload时调用上传进度条
- Updated dependencies [06ebf22]
- Updated dependencies [ad751aa]
- Updated dependencies [ad751aa]
  - @wangeditor-next/core@1.7.43

## 1.3.48

### Patch Changes

- Updated dependencies [a37ae4b]
  - @wangeditor-next/core@1.7.42

## 1.3.47

### Patch Changes

- a4b6fd8: chore: add rollup package link
- Updated dependencies [a4b6fd8]
  - @wangeditor-next/core@1.7.41

## 1.3.46

### Patch Changes

- Updated dependencies [d000e3f]
  - @wangeditor-next/core@1.7.40

## 1.3.45

### Patch Changes

- Updated dependencies [2b8635e]
  - @wangeditor-next/core@1.7.39

## 1.3.44

### Patch Changes

- Updated dependencies [5e7bfdf]
  - @wangeditor-next/core@1.7.38

## 1.3.43

### Patch Changes

- Updated dependencies [8c91da0]
  - @wangeditor-next/core@1.7.37

## 1.3.42

### Patch Changes

- Updated dependencies [54e958e]
  - @wangeditor-next/core@1.7.36

## 1.3.41

### Patch Changes

- Updated dependencies [e6f4533]
  - @wangeditor-next/core@1.7.35

## 1.3.40

### Patch Changes

- Updated dependencies [1450d35]
  - @wangeditor-next/core@1.7.34

## 1.3.39

### Patch Changes

- Updated dependencies [71397d4]
  - @wangeditor-next/core@1.7.33

## 1.3.38

### Patch Changes

- Updated dependencies [c60e0e2]
  - @wangeditor-next/core@1.7.32

## 1.3.37

### Patch Changes

- Updated dependencies [76fb46e]
  - @wangeditor-next/core@1.7.31

## 1.3.36

### Patch Changes

- Updated dependencies [53fcee8]
  - @wangeditor-next/core@1.7.30

## 1.3.35

### Patch Changes

- Updated dependencies [d1d8246]
  - @wangeditor-next/core@1.7.29

## 1.3.34

### Patch Changes

- Updated dependencies [7225111]
  - @wangeditor-next/core@1.7.28

## 1.3.33

### Patch Changes

- Updated dependencies [2099e64]
  - @wangeditor-next/core@1.7.27

## 1.3.32

### Patch Changes

- Updated dependencies [5fa2a72]
  - @wangeditor-next/core@1.7.26

## 1.3.31

### Patch Changes

- 33d87c9: video module add align prop

## 1.3.30

### Patch Changes

- Updated dependencies [7b80f5d]
  - @wangeditor-next/core@1.7.25

## 1.3.29

### Patch Changes

- Updated dependencies [af6b10e]
  - @wangeditor-next/core@1.7.24

## 1.3.28

### Patch Changes

- Updated dependencies [9fb698d]
  - @wangeditor-next/core@1.7.23

## 1.3.27

### Patch Changes

- Updated dependencies [fa8b969]
  - @wangeditor-next/core@1.7.22

## 1.3.26

### Patch Changes

- Updated dependencies [258e365]
  - @wangeditor-next/core@1.7.21

## 1.3.25

### Patch Changes

- Updated dependencies [58022b2]
  - @wangeditor-next/core@1.7.20

## 1.3.24

### Patch Changes

- Updated dependencies [85c2579]
  - @wangeditor-next/core@1.7.19

## 1.3.23

### Patch Changes

- Updated dependencies [1e70838]
  - @wangeditor-next/core@1.7.18

## 1.3.22

### Patch Changes

- Updated dependencies [f1848d5]
  - @wangeditor-next/core@1.7.17

## 1.3.21

### Patch Changes

- Updated dependencies [a9982a5]
  - @wangeditor-next/core@1.7.16

## 1.3.20

### Patch Changes

- dc5dea1: 253 图片无法回显行内元素包含行内元素无法解析
- Updated dependencies [dc5dea1]
  - @wangeditor-next/core@1.7.15

## 1.3.19

### Patch Changes

- 3ed8ab9: perf: refactor upload type
- Updated dependencies [3ed8ab9]
  - @wangeditor-next/core@1.7.14

## 1.3.18

### Patch Changes

- Updated dependencies [c18aa53]
  - @wangeditor-next/core@1.7.13

## 1.3.17

### Patch Changes

- c0cfd9c: 254 在windows上搭建webview2或者electron客户端使用wangeditor和搜狗输入法执行特定步骤会出现异常
- Updated dependencies [c0cfd9c]
  - @wangeditor-next/core@1.7.12

## 1.3.16

### Patch Changes

- ceeb138: fix path resolve warning
- Updated dependencies [ceeb138]
  - @wangeditor-next/core@1.7.11

## 1.3.15

### Patch Changes

- Updated dependencies [3dbff77]
  - @wangeditor-next/core@1.7.10

## 1.3.14

### Patch Changes

- c6fa96e: fix: upload multi files with maxNumberofFiles

## 1.3.13

### Patch Changes

- Updated dependencies [eea16b2]
  - @wangeditor-next/core@1.7.9

## 1.3.12

### Patch Changes

- Updated dependencies [f111276]
  - @wangeditor-next/core@1.7.8

## 1.3.11

### Patch Changes

- ac57da1: refactor test and build depts
- Updated dependencies [ac57da1]
  - @wangeditor-next/core@1.7.7

## 1.3.10

### Patch Changes

- c7ef2d0: refactor by new eslint rule
- Updated dependencies [c7ef2d0]
  - @wangeditor-next/core@1.7.6

## 1.3.9

### Patch Changes

- Updated dependencies [7d067a0]
  - @wangeditor-next/core@1.7.5

## 1.3.8

### Patch Changes

- 52340bc: refactor workflow
- Updated dependencies [52340bc]
  - @wangeditor-next/core@1.7.4

All notable changes to this project will be documented in this file.
See [Conventional Commits](https://conventionalcommits.org) for commit guidelines.

## [1.3.7](https://github.com/wangeditor-next/wangeditor-next/compare/@wangeditor-next/video-module@1.3.6...@wangeditor-next/video-module@1.3.7) (2024-09-06)

### Bug Fixes

- **video:** add mode highest ([bbd4565](https://github.com/wangeditor-next/wangeditor-next/commit/bbd4565c0c2ba96b3f42512df47fa4f29c0c4d52))

## [1.3.6](https://github.com/wangeditor-next/wangeditor-next/compare/@wangeditor-next/video-module@1.3.5...@wangeditor-next/video-module@1.3.6) (2024-08-29)

### Reverts

- Revert "chore: modify package publish config" ([7e2785e](https://github.com/wangeditor-next/wangeditor-next/commit/7e2785ede4512e19f8a337e745440e7bf9de2f30))

## [1.3.5](https://github.com/wangeditor-next/wangeditor-next/compare/@wangeditor-next/video-module@1.3.4...@wangeditor-next/video-module@1.3.5) (2024-08-25)

**Note:** Version bump only for package @wangeditor-next/video-module

## [1.3.4](https://github.com/wangeditor-next/wangeditor-next/compare/@wangeditor-next/video-module@1.3.3...@wangeditor-next/video-module@1.3.4) (2024-08-03)

**Note:** Version bump only for package @wangeditor-next/video-module

## [1.3.3](https://github.com/wangeditor-next/wangeditor-next/compare/@wangeditor-next/video-module@1.3.2...@wangeditor-next/video-module@1.3.3) (2024-07-27)

### Bug Fixes

- **video module:** sethtml error ([3a0dfde](https://github.com/wangeditor-next/wangeditor-next/commit/3a0dfde56645d773117bb67c6068948b148c7b82))

## [1.3.2](https://github.com/wangeditor-next/wangeditor-next/compare/@wangeditor-next/video-module@1.3.2-alpha.0...@wangeditor-next/video-module@1.3.2) (2024-07-27)

### Reverts

- Revert "chore(release): publish" ([64b047f](https://github.com/wangeditor-next/wangeditor-next/commit/64b047f9ec1ff499d5ca6c6063f410f49fd779ba))

## [1.3.1](https://github.com/wangeditor-next/wangeditor-next/compare/@wangeditor-next/video-module@1.3.0...@wangeditor-next/video-module@1.3.1) (2024-07-23)

### Bug Fixes

- **video:** remove empty line ([9f5f0ba](https://github.com/wangeditor-next/wangeditor-next/commit/9f5f0bae4e290e99651bf3dda4af2b6332baf875))

# [1.3.0](https://github.com/wangeditor-next/wangeditor-next/compare/@wangeditor-next/video-module@1.2.4...@wangeditor-next/video-module@1.3.0) (2024-06-24)

### Bug Fixes

- **edit size:** input content show default value ([1521e40](https://github.com/wangeditor-next/wangeditor-next/commit/1521e404969aca90a3bc600bfbb3ea30bb6eb3f3))
- **edit size:** input content show default value ([6418903](https://github.com/wangeditor-next/wangeditor-next/commit/641890329a06cade7ad70abb9093719afce1811d))

### Features

- **video:** add edit video src menu ([77b6d13](https://github.com/wangeditor-next/wangeditor-next/commit/77b6d13a5bbbebbf56aee7b6113029b90f7d6686))

## [1.2.4](https://github.com/wangeditor-next/wangeditor-next/compare/@wangeditor-next/video-module@1.2.3...@wangeditor-next/video-module@1.2.4) (2024-06-22)

**Note:** Version bump only for package @wangeditor-next/video-module

## [1.2.3](https://github.com/wangeditor-next/wangeditor-next/compare/@wangeditor-next/video-module@1.2.2...@wangeditor-next/video-module@1.2.3) (2024-06-22)

### Performance Improvements

- **video:** modify video position by toolbar ([b0c5f0a](https://github.com/wangeditor-next/wangeditor-next/commit/b0c5f0a0fe8e0b0db4456f8777430a1610f700b7))

## [1.2.2](https://github.com/wangeditor-next/wangeditor-next/compare/@wangeditor-next/video-module@1.2.1...@wangeditor-next/video-module@1.2.2) (2024-06-13)

### Performance Improvements

- add edit image and video width height menu ([f0a9ce6](https://github.com/wangeditor-next/wangeditor-next/commit/f0a9ce6a24107e6e4865f38dd8cd1c7f048551f2))

## [1.2.1](https://github.com/wangeditor-next/wangeditor-next/compare/@wangeditor-next/video-module@1.2.0...@wangeditor-next/video-module@1.2.1) (2024-06-04)

### Performance Improvements

- **issue 5259:** video element default center ([9c01d40](https://github.com/wangeditor-next/wangeditor-next/commit/9c01d4029dd5a63869e737e579f4a0af50650e1e))

# 1.2.0 (2024-05-19)

### Bug Fixes

- 部分菜单 disabled ([87f1233](https://github.com/wangeditor-next/wangeditor-next/commit/87f12332a087072406c1988dc5cef2eae8335375))
- 插入图片的 < > 替换 ([5721560](https://github.com/wangeditor-next/wangeditor-next/commit/57215609ada8b9d15f5505d1ba52e49707b5b183))
- 更新各包之间依赖版本 ([75c552c](https://github.com/wangeditor-next/wangeditor-next/commit/75c552cc8ed54765bebb86a7ec5329a7fc79e85f))
- 上传视频 - customBrowseAndUpload 缺少 poster ([c24627a](https://github.com/wangeditor-next/wangeditor-next/commit/c24627aaa4c173c5d435e3077dfe8f6b4a9a87b1))
- 修复 pnpm 安装 @wangeditor/editor 出现警告的问题 ([4087fbe](https://github.com/wangeditor-next/wangeditor-next/commit/4087fbee01c76bdd55e747a5e86c5e4a8d6a8353))
- 修复视频无法被xml-formatter解析的问题 ([e081518](https://github.com/wangeditor-next/wangeditor-next/commit/e08151863628e0241fe4a3d5858cda4c8ea57949)), closes [#101](https://github.com/wangeditor-next/wangeditor-next/issues/101) [#95](https://github.com/wangeditor-next/wangeditor-next/issues/95) [#70](https://github.com/wangeditor-next/wangeditor-next/issues/70) [#69](https://github.com/wangeditor-next/wangeditor-next/issues/69)
- 移除了每个包下的 publishConfig directory 配置 ([16559f0](https://github.com/wangeditor-next/wangeditor-next/commit/16559f052545c111318be760e64291a521bdcc65))
- checkVideo 增加 poster 参数 ([c0402e1](https://github.com/wangeditor-next/wangeditor-next/commit/c0402e155470233d256e037d863dab74c026b7f6))
- customInsert 不触发 onSuccess ([d6f4a1b](https://github.com/wangeditor-next/wangeditor-next/commit/d6f4a1b1494864b116a1310cce2d9e8632c92c6f))
- fix插入视频报错的问题 ([f78b06d](https://github.com/wangeditor-next/wangeditor-next/commit/f78b06d7f75c288f306f04fbfec1dfeb1332a861))
- fix视频插入iframe时报错的问题 ([ad8f9ce](https://github.com/wangeditor-next/wangeditor-next/commit/ad8f9cea0f7eae1cb0bc51dba64585be05dfda2f))
- menu active ([10829e2](https://github.com/wangeditor-next/wangeditor-next/commit/10829e2e9e1d864d4900821ee3d5fa516b8cca2a))
- parse html - v4 video ([8dca822](https://github.com/wangeditor-next/wangeditor-next/commit/8dca822f9f1b52fd71dd6e17f0954d6aa016324b))
- rename es module filename ([1821d4e](https://github.com/wangeditor-next/wangeditor-next/commit/1821d4eef49e64efcb41b848849ca7a5e6472044))
- shadow dom 中 modal 输入框异常 ([ef3b199](https://github.com/wangeditor-next/wangeditor-next/commit/ef3b199a3e74c6b8ba61ed781e1aa13a1c5acfde))
- table - elemToHtml ([e36e609](https://github.com/wangeditor-next/wangeditor-next/commit/e36e6092ef721723169afc8bf0560a47ac9f4dfc))
- video - 键盘删除 ([5a6bedd](https://github.com/wangeditor-next/wangeditor-next/commit/5a6bedd80fa0d758270731f62115637ad7f313d0))
- video poster（不想升级大版本，所有暂用 fix 不用 feature） ([5a2aff9](https://github.com/wangeditor-next/wangeditor-next/commit/5a2aff92bc23f240bd249a7294874940cfc9f717))

### Features

- 表格拖拽列宽 ([46ea2c0](https://github.com/wangeditor-next/wangeditor-next/commit/46ea2c0f831b03ebca5fddfd59d682fed0b3476e))
- 增加 enable disable API（删除 setConfig setMenuConfig API） ([984fc50](https://github.com/wangeditor-next/wangeditor-next/commit/984fc50520061fc34ea08f4136bdeb93dee46564))
- editVideoSize ([375eecb](https://github.com/wangeditor-next/wangeditor-next/commit/375eecba826eac681268c55c47bcd922f7157d63))
- enter menu ([988fc31](https://github.com/wangeditor-next/wangeditor-next/commit/988fc31f31de3d37dffbf54abb784cceb8e6118d))
- i18n ([c11b244](https://github.com/wangeditor-next/wangeditor-next/commit/c11b2440f91b99d40bca18b675c66a22b6e160c9))
- parse html ([2a5eace](https://github.com/wangeditor-next/wangeditor-next/commit/2a5eace00f33cded50b68e8164748ec2480213fd))
- parse src (link image video) ([715a841](https://github.com/wangeditor-next/wangeditor-next/commit/715a841fc6c730ee2b448a1799a07ce778128aad))
- setHtml ([f4f91b8](https://github.com/wangeditor-next/wangeditor-next/commit/f4f91b883298091e3679ca6b206ae0d796003772))
- toHtml 机制 ([1c4d872](https://github.com/wangeditor-next/wangeditor-next/commit/1c4d8729f84aaab6a448f23064b34a20596305e9))
- upload video ([ac8e6f8](https://github.com/wangeditor-next/wangeditor-next/commit/ac8e6f8b5258e593714676a6f6be359ba525833c))
- video menu config ([7fa3783](https://github.com/wangeditor-next/wangeditor-next/commit/7fa3783c42aa83f7d53c8be34be3c8b7c8a64754))

## [1.1.4](https://github.com/wangeditor-next/wangeditor-next/compare/@wangeditor/video-module@1.1.3...@wangeditor/video-module@1.1.4) (2022-09-27)

**Note:** Version bump only for package @wangeditor/video-module

## [1.1.3](https://github.com/wangeditor-next/wangeditor-next/compare/@wangeditor/video-module@1.1.2...@wangeditor/video-module@1.1.3) (2022-09-15)

### Bug Fixes

- customInsert 不触发 onSuccess ([d6f4a1b](https://github.com/wangeditor-next/wangeditor-next/commit/d6f4a1b1494864b116a1310cce2d9e8632c92c6f))
- 上传视频 - customBrowseAndUpload 缺少 poster ([c24627a](https://github.com/wangeditor-next/wangeditor-next/commit/c24627aaa4c173c5d435e3077dfe8f6b4a9a87b1))

## [1.1.2](https://github.com/wangeditor-next/wangeditor-next/compare/@wangeditor/video-module@1.1.1...@wangeditor/video-module@1.1.2) (2022-08-30)

### Bug Fixes

- checkVideo 增加 poster 参数 ([c0402e1](https://github.com/wangeditor-next/wangeditor-next/commit/c0402e155470233d256e037d863dab74c026b7f6))

## [1.1.1](https://github.com/wangeditor-next/wangeditor-next/compare/@wangeditor/video-module@1.1.0...@wangeditor/video-module@1.1.1) (2022-07-14)

### Bug Fixes

- video poster（不想升级大版本，所有暂用 fix 不用 feature） ([5a2aff9](https://github.com/wangeditor-next/wangeditor-next/commit/5a2aff92bc23f240bd249a7294874940cfc9f717))

# [1.1.0](https://github.com/wangeditor-next/wangeditor-next/compare/@wangeditor/video-module@1.0.1...@wangeditor/video-module@1.1.0) (2022-05-25)

### Features

- editVideoSize ([375eecb](https://github.com/wangeditor-next/wangeditor-next/commit/375eecba826eac681268c55c47bcd922f7157d63))
- enter menu ([988fc31](https://github.com/wangeditor-next/wangeditor-next/commit/988fc31f31de3d37dffbf54abb784cceb8e6118d))
- setHtml ([f4f91b8](https://github.com/wangeditor-next/wangeditor-next/commit/f4f91b883298091e3679ca6b206ae0d796003772))
- 表格拖拽列宽 ([46ea2c0](https://github.com/wangeditor-next/wangeditor-next/commit/46ea2c0f831b03ebca5fddfd59d682fed0b3476e))

## 1.0.1 (2022-04-18)

### Bug Fixes

- 部分菜单 disabled ([87f1233](https://github.com/wangeditor-next/wangeditor-next/commit/87f12332a087072406c1988dc5cef2eae8335375))
- 插入图片的 < > 替换 ([5721560](https://github.com/wangeditor-next/wangeditor-next/commit/57215609ada8b9d15f5505d1ba52e49707b5b183))
- 更新各包之间依赖版本 ([75c552c](https://github.com/wangeditor-next/wangeditor-next/commit/75c552cc8ed54765bebb86a7ec5329a7fc79e85f))
- 修复 pnpm 安装 @wangeditor/editor 出现警告的问题 ([4087fbe](https://github.com/wangeditor-next/wangeditor-next/commit/4087fbee01c76bdd55e747a5e86c5e4a8d6a8353))
- 修复视频无法被xml-formatter解析的问题 ([e081518](https://github.com/wangeditor-next/wangeditor-next/commit/e08151863628e0241fe4a3d5858cda4c8ea57949)), closes [#101](https://github.com/wangeditor-next/wangeditor-next/issues/101) [#95](https://github.com/wangeditor-next/wangeditor-next/issues/95) [#70](https://github.com/wangeditor-next/wangeditor-next/issues/70) [#69](https://github.com/wangeditor-next/wangeditor-next/issues/69)
- 移除了每个包下的 publishConfig directory 配置 ([16559f0](https://github.com/wangeditor-next/wangeditor-next/commit/16559f052545c111318be760e64291a521bdcc65))
- fix插入视频报错的问题 ([f78b06d](https://github.com/wangeditor-next/wangeditor-next/commit/f78b06d7f75c288f306f04fbfec1dfeb1332a861))
- fix视频插入iframe时报错的问题 ([ad8f9ce](https://github.com/wangeditor-next/wangeditor-next/commit/ad8f9cea0f7eae1cb0bc51dba64585be05dfda2f))
- menu active ([10829e2](https://github.com/wangeditor-next/wangeditor-next/commit/10829e2e9e1d864d4900821ee3d5fa516b8cca2a))
- parse html - v4 video ([8dca822](https://github.com/wangeditor-next/wangeditor-next/commit/8dca822f9f1b52fd71dd6e17f0954d6aa016324b))
- rename es module filename ([1821d4e](https://github.com/wangeditor-next/wangeditor-next/commit/1821d4eef49e64efcb41b848849ca7a5e6472044))
- shadow dom 中 modal 输入框异常 ([ef3b199](https://github.com/wangeditor-next/wangeditor-next/commit/ef3b199a3e74c6b8ba61ed781e1aa13a1c5acfde))
- table - elemToHtml ([e36e609](https://github.com/wangeditor-next/wangeditor-next/commit/e36e6092ef721723169afc8bf0560a47ac9f4dfc))
- video - 键盘删除 ([5a6bedd](https://github.com/wangeditor-next/wangeditor-next/commit/5a6bedd80fa0d758270731f62115637ad7f313d0))

### Features

- 增加 enable disable API（删除 setConfig setMenuConfig API） ([984fc50](https://github.com/wangeditor-next/wangeditor-next/commit/984fc50520061fc34ea08f4136bdeb93dee46564))
- i18n ([c11b244](https://github.com/wangeditor-next/wangeditor-next/commit/c11b2440f91b99d40bca18b675c66a22b6e160c9))
- parse html ([2a5eace](https://github.com/wangeditor-next/wangeditor-next/commit/2a5eace00f33cded50b68e8164748ec2480213fd))
- parse src (link image video) ([715a841](https://github.com/wangeditor-next/wangeditor-next/commit/715a841fc6c730ee2b448a1799a07ce778128aad))
- toHtml 机制 ([1c4d872](https://github.com/wangeditor-next/wangeditor-next/commit/1c4d8729f84aaab6a448f23064b34a20596305e9))
- upload video ([ac8e6f8](https://github.com/wangeditor-next/wangeditor-next/commit/ac8e6f8b5258e593714676a6f6be359ba525833c))
- video menu config ([7fa3783](https://github.com/wangeditor-next/wangeditor-next/commit/7fa3783c42aa83f7d53c8be34be3c8b7c8a64754))
