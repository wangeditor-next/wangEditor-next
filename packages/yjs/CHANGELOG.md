# @wangeditor-next/yjs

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

- 5c3b313: Keep automatic table size measurements out of undo and redo, including in collaborative editors. Measured dimensions still update and sync. Manual column and row size changes remain undoable.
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

- 133819f: Fix published package entrypoint metadata and validate generated artifact paths.
- f035f0d: Use the documented public globals for internal UMD dependencies.
- Updated dependencies [2090ba7]
  - @wangeditor-next/core@6.2.0

## 6.1.1

### Patch Changes

- @wangeditor-next/core@6.1.1

## 2.0.3

### Patch Changes

- 96541bb: Remove monorepo-only imports from published declarations and expose subpath declaration mappings for
  TypeScript consumers using classic Node module resolution.
- 9c363d7: Fix remote text insertion and same-parent node movement convergence, define UMD dependency globals,
  and harden the React and Vue demos against duplicate initialization and stale connections.
- Updated dependencies [96541bb]
  - @wangeditor-next/core@1.9.7

## 2.0.2

### Patch Changes

- a341fd2: chore: relax internal peer dependency ranges to reduce forced lockstep upgrades.
- Updated dependencies [5efc385]
  - @wangeditor-next/core@1.9.2

## 2.0.1

### Patch Changes

- Updated dependencies [8a8ae86]
  - @wangeditor-next/core@1.9.1

## 2.0.0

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

## 1.0.5

### Patch Changes

- Updated dependencies [ef9d73d]
  - @wangeditor-next/core@1.8.5

## 1.0.4

### Patch Changes

- Updated dependencies [0b21edf]
- Updated dependencies [db75eaf]
- Updated dependencies [69125f8]
- Updated dependencies [dcf7a98]
- Updated dependencies [008047e]
  - @wangeditor-next/core@1.8.4

## 1.0.3

### Patch Changes

- Updated dependencies [d311c7a]
- Updated dependencies [539e9f0]
- Updated dependencies [647b74c]
- Updated dependencies [6641948]
- Updated dependencies [b2c0fa7]
- Updated dependencies [91dd27e]
- Updated dependencies [e90bd5b]
  - @wangeditor-next/core@1.8.3

## 1.0.2

### Patch Changes

- Updated dependencies [38532c2]
  - @wangeditor-next/core@1.8.2

## 1.0.1

### Patch Changes

- Updated dependencies [148253e]
- Updated dependencies [0c091d0]
  - @wangeditor-next/core@1.8.1

## 1.0.0

### Patch Changes

- Updated dependencies [fe22817]
- Updated dependencies [d51d961]
  - @wangeditor-next/core@1.8.0

## 0.1.50

### Patch Changes

- Updated dependencies [b260572]
  - @wangeditor-next/core@1.7.51

## 0.1.49

### Patch Changes

- Updated dependencies [2da282d]
- Updated dependencies [2c68112]
  - @wangeditor-next/core@1.7.50

## 0.1.48

### Patch Changes

- Updated dependencies [00d1de8]
  - @wangeditor-next/core@1.7.49

## 0.1.47

### Patch Changes

- Updated dependencies [2d02268]
  - @wangeditor-next/core@1.7.48

## 0.1.46

### Patch Changes

- 5150062: Upgrade the Slate dependency line to `slate@^0.123.0` and `slate-history@^0.115.0`, and realign wangEditor's DOM bridge, selection sync, and composition handling with current Slate behavior.

  This release also fixes regressions around full-document delete normalization, selectionchange handling in `Document | ShadowRoot`, and related list / paste / image / code-block flows covered by the workspace E2E suite.

- Updated dependencies [f52436a]
- Updated dependencies [f6836b6]
- Updated dependencies [015c192]
- Updated dependencies [5150062]
  - @wangeditor-next/core@1.7.47

## 0.1.45

### Patch Changes

- Updated dependencies [943a933]
- Updated dependencies [1a859f0]
- Updated dependencies [890a8b5]
- Updated dependencies [c10a734]
- Updated dependencies [c47ad92]
- Updated dependencies [56e2d9a]
  - @wangeditor-next/core@1.7.46

## 0.1.44

### Patch Changes

- 5aeb10f: feat(yjs): add yjs-for-vue(#165)

## 0.1.43

### Patch Changes

- 7808410: feat(table): 添加行拖动和调整高度功能
- Updated dependencies [fdd0544]
- Updated dependencies [e320246]
- Updated dependencies [7808410]
  - @wangeditor-next/core@1.7.45

## 0.1.42

### Patch Changes

- Updated dependencies [f6e1fda]
  - @wangeditor-next/core@1.7.44

## 0.1.41

### Patch Changes

- Updated dependencies [06ebf22]
- Updated dependencies [ad751aa]
- Updated dependencies [ad751aa]
  - @wangeditor-next/core@1.7.43

## 0.1.40

### Patch Changes

- Updated dependencies [a37ae4b]
  - @wangeditor-next/core@1.7.42

## 0.1.39

### Patch Changes

- a4b6fd8: chore: add rollup package link
- Updated dependencies [a4b6fd8]
  - @wangeditor-next/core@1.7.41

## 0.1.38

### Patch Changes

- Updated dependencies [d000e3f]
  - @wangeditor-next/core@1.7.40

## 0.1.37

### Patch Changes

- Updated dependencies [2b8635e]
  - @wangeditor-next/core@1.7.39

## 0.1.36

### Patch Changes

- Updated dependencies [5e7bfdf]
  - @wangeditor-next/core@1.7.38

## 0.1.35

### Patch Changes

- Updated dependencies [8c91da0]
  - @wangeditor-next/core@1.7.37

## 0.1.34

### Patch Changes

- Updated dependencies [54e958e]
  - @wangeditor-next/core@1.7.36

## 0.1.33

### Patch Changes

- Updated dependencies [e6f4533]
  - @wangeditor-next/core@1.7.35

## 0.1.32

### Patch Changes

- Updated dependencies [1450d35]
  - @wangeditor-next/core@1.7.34

## 0.1.31

### Patch Changes

- Updated dependencies [71397d4]
  - @wangeditor-next/core@1.7.33

## 0.1.30

### Patch Changes

- Updated dependencies [c60e0e2]
  - @wangeditor-next/core@1.7.32

## 0.1.29

### Patch Changes

- Updated dependencies [76fb46e]
  - @wangeditor-next/core@1.7.31

## 0.1.28

### Patch Changes

- Updated dependencies [53fcee8]
  - @wangeditor-next/core@1.7.30

## 0.1.27

### Patch Changes

- Updated dependencies [d1d8246]
  - @wangeditor-next/core@1.7.29

## 0.1.26

### Patch Changes

- Updated dependencies [7225111]
  - @wangeditor-next/core@1.7.28

## 0.1.25

### Patch Changes

- Updated dependencies [2099e64]
  - @wangeditor-next/core@1.7.27

## 0.1.24

### Patch Changes

- Updated dependencies [5fa2a72]
  - @wangeditor-next/core@1.7.26

## 0.1.23

### Patch Changes

- Updated dependencies [7b80f5d]
  - @wangeditor-next/core@1.7.25

## 0.1.22

### Patch Changes

- Updated dependencies [af6b10e]
  - @wangeditor-next/core@1.7.24

## 0.1.21

### Patch Changes

- Updated dependencies [9fb698d]
  - @wangeditor-next/core@1.7.23

## 0.1.20

### Patch Changes

- Updated dependencies [fa8b969]
  - @wangeditor-next/core@1.7.22

## 0.1.19

### Patch Changes

- Updated dependencies [258e365]
  - @wangeditor-next/core@1.7.21

## 0.1.18

### Patch Changes

- Updated dependencies [58022b2]
  - @wangeditor-next/core@1.7.20

## 0.1.17

### Patch Changes

- Updated dependencies [85c2579]
  - @wangeditor-next/core@1.7.19

## 0.1.16

### Patch Changes

- Updated dependencies [1e70838]
  - @wangeditor-next/core@1.7.18

## 0.1.15

### Patch Changes

- Updated dependencies [f1848d5]
  - @wangeditor-next/core@1.7.17

## 0.1.14

### Patch Changes

- Updated dependencies [a9982a5]
  - @wangeditor-next/core@1.7.16

## 0.1.13

### Patch Changes

- Updated dependencies [dc5dea1]
  - @wangeditor-next/core@1.7.15

## 0.1.12

### Patch Changes

- Updated dependencies [3ed8ab9]
  - @wangeditor-next/core@1.7.14

## 0.1.11

### Patch Changes

- Updated dependencies [c18aa53]
  - @wangeditor-next/core@1.7.13

## 0.1.10

### Patch Changes

- c0cfd9c: 254 在windows上搭建webview2或者electron客户端使用wangeditor和搜狗输入法执行特定步骤会出现异常
- Updated dependencies [c0cfd9c]
  - @wangeditor-next/core@1.7.12

## 0.1.9

### Patch Changes

- ceeb138: fix path resolve warning
- Updated dependencies [ceeb138]
  - @wangeditor-next/core@1.7.11

## 0.1.8

### Patch Changes

- Updated dependencies [3dbff77]
  - @wangeditor-next/core@1.7.10

## 0.1.7

### Patch Changes

- Updated dependencies [eea16b2]
  - @wangeditor-next/core@1.7.9

## 0.1.6

### Patch Changes

- Updated dependencies [f111276]
  - @wangeditor-next/core@1.7.8

## 0.1.5

### Patch Changes

- ac57da1: refactor test and build depts
- Updated dependencies [ac57da1]
  - @wangeditor-next/core@1.7.7

## 0.1.4

### Patch Changes

- c7ef2d0: refactor by new eslint rule
- Updated dependencies [c7ef2d0]
  - @wangeditor-next/core@1.7.6

## 0.1.3

### Patch Changes

- Updated dependencies [7d067a0]
  - @wangeditor-next/core@1.7.5

## 0.1.2

### Patch Changes

- 52340bc: refactor workflow
- Updated dependencies [52340bc]
  - @wangeditor-next/core@1.7.4
