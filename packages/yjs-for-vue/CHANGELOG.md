# @wangeditor-next/yjs-for-vue

## 6.7.6

### Patch Changes

- @wangeditor-next/editor@6.7.6
- @wangeditor-next/yjs@6.7.6

## 6.7.5

### Patch Changes

- @wangeditor-next/editor@6.7.5
- @wangeditor-next/yjs@6.7.5

## 6.7.4

### Patch Changes

- @wangeditor-next/editor@6.7.4
- @wangeditor-next/yjs@6.7.4

## 6.7.3

### Patch Changes

- Updated dependencies [5c3b313]
  - @wangeditor-next/yjs@6.7.3
  - @wangeditor-next/editor@6.7.3

## 6.7.2

### Patch Changes

- @wangeditor-next/editor@6.7.2
- @wangeditor-next/yjs@6.7.2

## 6.7.1

### Patch Changes

- @wangeditor-next/editor@6.7.1
- @wangeditor-next/yjs@6.7.1

## 6.7.0

### Patch Changes

- @wangeditor-next/editor@6.7.0
- @wangeditor-next/yjs@6.7.0

## 6.6.2

### Patch Changes

- @wangeditor-next/editor@6.6.2
- @wangeditor-next/yjs@6.6.2

## 6.6.1

### Patch Changes

- @wangeditor-next/editor@6.6.1
- @wangeditor-next/yjs@6.6.1

## 6.6.0

### Patch Changes

- @wangeditor-next/editor@6.6.0
- @wangeditor-next/yjs@6.6.0

## 6.5.2

### Patch Changes

- @wangeditor-next/editor@6.5.2
- @wangeditor-next/yjs@6.5.2

## 6.5.1

### Patch Changes

- @wangeditor-next/editor@6.5.1
- @wangeditor-next/yjs@6.5.1

## 6.5.0

### Minor Changes

- 527fcba: Modernize the workspace toolchain and expand Slate support to ^0.124.0 || ^0.126.2 while retaining the existing Vue, React, Uppy, Yjs and Snabbdom consumer peer ranges. Keep the release in the 6.x product line without a content-schema migration.

  The Vue adapter keeps Vue 3.0-compatible runtime helpers and declarations, and table resize flags retain their nullable public types. Uppy 6 and i18next 26 are deferred; the full editor continues to use Uppy 5 and i18next 23. Development tooling and collaboration demos use the newer Vite, Vitest, TypeScript, React, Vue, Yjs, y-websocket and UnoCSS integrations. See docs/dependency-modernization.md for supported versions, validation and rollback.

### Patch Changes

- Updated dependencies [0421701]
- Updated dependencies [527fcba]
- Updated dependencies [80d52cb]
  - @wangeditor-next/editor@6.5.0
  - @wangeditor-next/yjs@6.5.0

## 6.4.3

### Patch Changes

- 0835b1a: Replace the remaining package Rollup builds with tsdown/Rolldown while preserving ESM, UMD, CSS, multi-entry, and declaration entrypoints.
- Updated dependencies [a60cb9f]
- Updated dependencies [89843da]
- Updated dependencies [0835b1a]
  - @wangeditor-next/editor@6.4.3
  - @wangeditor-next/yjs@6.4.3

## 6.4.2

### Patch Changes

- Updated dependencies [12f4986]
  - @wangeditor-next/editor@6.4.2
  - @wangeditor-next/yjs@6.4.2

## 6.4.1

### Patch Changes

- @wangeditor-next/editor@6.4.1
- @wangeditor-next/yjs@6.4.1

## 6.4.0

### Patch Changes

- @wangeditor-next/editor@6.4.0
- @wangeditor-next/yjs@6.4.0

## 6.3.0

### Patch Changes

- Updated dependencies [8f210be]
  - @wangeditor-next/editor@6.3.0
  - @wangeditor-next/yjs@6.3.0

## 6.2.0

### Patch Changes

- 133819f: Fix published package entrypoint metadata and validate generated artifact paths.
- Updated dependencies [2090ba7]
- Updated dependencies [133819f]
- Updated dependencies [f035f0d]
  - @wangeditor-next/editor@6.2.0
  - @wangeditor-next/yjs@6.2.0

## 6.1.1

### Patch Changes

- Updated dependencies [05984bf]
  - @wangeditor-next/editor@6.1.1
  - @wangeditor-next/yjs@6.1.1

## 3.0.1

### Patch Changes

- 9c363d7: Fix remote text insertion and same-parent node movement convergence, define UMD dependency globals,
  and harden the React and Vue demos against duplicate initialization and stale connections.
- Updated dependencies [96541bb]
- Updated dependencies [9c363d7]
  - @wangeditor-next/editor@6.0.1
  - @wangeditor-next/yjs@2.0.3

## 3.0.0

### Patch Changes

- Updated dependencies [79cf24b]
- Updated dependencies [f60d3a7]
- Updated dependencies [588b6d3]
  - @wangeditor-next/editor@6.0.0

## 2.0.2

### Patch Changes

- a341fd2: chore: relax internal peer dependency ranges to reduce forced lockstep upgrades.
- Updated dependencies [a341fd2]
  - @wangeditor-next/yjs@2.0.2
  - @wangeditor-next/editor@5.7.8

## 2.0.1

### Patch Changes

- Updated dependencies [8a8ae86]
  - @wangeditor-next/editor@5.7.7
  - @wangeditor-next/yjs@2.0.1

## 2.0.0

### Patch Changes

- f8d9577: Align Slate to `^0.124.0` across the monorepo to avoid mixed Slate type sources.
  - upgrade all internal `slate` dependency and peer dependency ranges from `^0.123.0` to `^0.124.0`
  - remove dual installation of `slate@0.123.x` and `slate@0.124.x` in workspace builds
  - fix `@wangeditor-next/yjs-for-react` build failures caused by cross-version Slate type incompatibilities

- Updated dependencies [f8d9577]
- Updated dependencies [0459fb2]
  - @wangeditor-next/editor@5.7.6
  - @wangeditor-next/yjs@2.0.0

## 1.0.5

### Patch Changes

- Updated dependencies [42d5803]
  - @wangeditor-next/editor@5.7.5
  - @wangeditor-next/yjs@1.0.5

## 1.0.4

### Patch Changes

- Updated dependencies [0b21edf]
- Updated dependencies [008047e]
- Updated dependencies [438ab1c]
  - @wangeditor-next/editor@5.7.4
  - @wangeditor-next/yjs@1.0.4

## 1.0.3

### Patch Changes

- Updated dependencies [d311c7a]
- Updated dependencies [6641948]
- Updated dependencies [edc17af]
- Updated dependencies [b2c0fa7]
- Updated dependencies [e90bd5b]
  - @wangeditor-next/editor@5.7.3
  - @wangeditor-next/yjs@1.0.3

## 1.0.2

### Patch Changes

- Updated dependencies [38532c2]
- Updated dependencies [ff0ba6a]
  - @wangeditor-next/editor@5.7.2
  - @wangeditor-next/yjs@1.0.2

## 1.0.1

### Patch Changes

- Updated dependencies [148253e]
- Updated dependencies [0c091d0]
  - @wangeditor-next/editor@5.7.1
  - @wangeditor-next/yjs@1.0.1

## 1.0.0

### Patch Changes

- Updated dependencies [fe22817]
- Updated dependencies [d51d961]
  - @wangeditor-next/editor@5.7.0
  - @wangeditor-next/yjs@1.0.0

## 0.1.10

### Patch Changes

- @wangeditor-next/editor@5.6.56
- @wangeditor-next/yjs@0.1.50

## 0.1.9

### Patch Changes

- @wangeditor-next/editor@5.6.55

## 0.1.8

### Patch Changes

- Updated dependencies [2da282d]
- Updated dependencies [3bdc0b7]
- Updated dependencies [2c68112]
  - @wangeditor-next/editor@5.6.54
  - @wangeditor-next/yjs@0.1.49

## 0.1.7

### Patch Changes

- Updated dependencies [00d1de8]
  - @wangeditor-next/editor@5.6.53
  - @wangeditor-next/yjs@0.1.48

## 0.1.6

### Patch Changes

- Updated dependencies [2d02268]
  - @wangeditor-next/editor@5.6.52
  - @wangeditor-next/yjs@0.1.47

## 0.1.5

### Patch Changes

- 5150062: Upgrade the Slate dependency line to `slate@^0.123.0` and `slate-history@^0.115.0`, and realign wangEditor's DOM bridge, selection sync, and composition handling with current Slate behavior.

  This release also fixes regressions around full-document delete normalization, selectionchange handling in `Document | ShadowRoot`, and related list / paste / image / code-block flows covered by the workspace E2E suite.

- Updated dependencies [015c192]
- Updated dependencies [5150062]
  - @wangeditor-next/editor@5.6.51
  - @wangeditor-next/yjs@0.1.46

## 0.1.4

### Patch Changes

- Updated dependencies [160e5a3]
  - @wangeditor-next/editor@5.6.50

## 0.1.3

### Patch Changes

- Updated dependencies [dd1b701]
  - @wangeditor-next/editor@5.6.49

## 0.1.2

### Patch Changes

- Updated dependencies [6b823fa]
  - @wangeditor-next/editor@5.6.48

## 0.1.1

### Patch Changes

- 5aeb10f: feat(yjs): add yjs-for-vue(#165)
- Updated dependencies [5aeb10f]
  - @wangeditor-next/yjs@0.1.44
  - @wangeditor-next/editor@5.6.47
