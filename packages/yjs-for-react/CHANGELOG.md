# @wangeditor-next/yjs-for-react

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

- c11a9e6: Fix browser ESM and UMD bundles calling require('react') from the bundled external-store shim. Reuse the consumer's React without adding new browser globals.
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

## 0.1.67

### Patch Changes

- @wangeditor-next/editor@5.6.56
- @wangeditor-next/yjs@0.1.50

## 0.1.66

### Patch Changes

- @wangeditor-next/editor@5.6.55

## 0.1.65

### Patch Changes

- Updated dependencies [2da282d]
- Updated dependencies [3bdc0b7]
- Updated dependencies [2c68112]
  - @wangeditor-next/editor@5.6.54
  - @wangeditor-next/yjs@0.1.49

## 0.1.64

### Patch Changes

- Updated dependencies [00d1de8]
  - @wangeditor-next/editor@5.6.53
  - @wangeditor-next/yjs@0.1.48

## 0.1.63

### Patch Changes

- Updated dependencies [2d02268]
  - @wangeditor-next/editor@5.6.52
  - @wangeditor-next/yjs@0.1.47

## 0.1.62

### Patch Changes

- 5150062: Upgrade the Slate dependency line to `slate@^0.123.0` and `slate-history@^0.115.0`, and realign wangEditor's DOM bridge, selection sync, and composition handling with current Slate behavior.

  This release also fixes regressions around full-document delete normalization, selectionchange handling in `Document | ShadowRoot`, and related list / paste / image / code-block flows covered by the workspace E2E suite.

- Updated dependencies [015c192]
- Updated dependencies [5150062]
  - @wangeditor-next/editor@5.6.51
  - @wangeditor-next/yjs@0.1.46

## 0.1.61

### Patch Changes

- Updated dependencies [160e5a3]
  - @wangeditor-next/editor@5.6.50

## 0.1.60

### Patch Changes

- Updated dependencies [dd1b701]
  - @wangeditor-next/editor@5.6.49

## 0.1.59

### Patch Changes

- Updated dependencies [6b823fa]
  - @wangeditor-next/editor@5.6.48

## 0.1.58

### Patch Changes

- Updated dependencies [5aeb10f]
  - @wangeditor-next/yjs@0.1.44
  - @wangeditor-next/editor@5.6.47

## 0.1.57

### Patch Changes

- Updated dependencies [b6e16d5]
  - @wangeditor-next/editor@5.6.46
  - @wangeditor-next/yjs@0.1.43

## 0.1.56

### Patch Changes

- 7808410: feat(table): 添加行拖动和调整高度功能
- Updated dependencies [7808410]
  - @wangeditor-next/editor@5.6.45
  - @wangeditor-next/yjs@0.1.43

## 0.1.55

### Patch Changes

- Updated dependencies [f6e1fda]
  - @wangeditor-next/editor@5.6.44
  - @wangeditor-next/yjs@0.1.42

## 0.1.54

### Patch Changes

- Updated dependencies [ad751aa]
- Updated dependencies [ad751aa]
  - @wangeditor-next/editor@5.6.43
  - @wangeditor-next/yjs@0.1.41

## 0.1.53

### Patch Changes

- Updated dependencies [a37ae4b]
  - @wangeditor-next/editor@5.6.42
  - @wangeditor-next/yjs@0.1.40

## 0.1.52

### Patch Changes

- Updated dependencies [cc355f3]
  - @wangeditor-next/editor@5.6.41

## 0.1.51

### Patch Changes

- a4b6fd8: chore: add rollup package link
- Updated dependencies [e204312]
- Updated dependencies [a4b6fd8]
  - @wangeditor-next/editor@5.6.40
  - @wangeditor-next/yjs@0.1.39

## 0.1.50

### Patch Changes

- Updated dependencies [b557818]
  - @wangeditor-next/editor@5.6.39
  - @wangeditor-next/yjs@0.1.38

## 0.1.49

### Patch Changes

- Updated dependencies [a28a86f]
  - @wangeditor-next/editor@5.6.38

## 0.1.48

### Patch Changes

- Updated dependencies [2b8635e]
  - @wangeditor-next/editor@5.6.37
  - @wangeditor-next/yjs@0.1.37

## 0.1.47

### Patch Changes

- Updated dependencies [6c7e34d]
  - @wangeditor-next/editor@5.6.36

## 0.1.46

### Patch Changes

- Updated dependencies [09fa830]
  - @wangeditor-next/editor@5.6.35
  - @wangeditor-next/yjs@0.1.36

## 0.1.45

### Patch Changes

- Updated dependencies [1450d35]
  - @wangeditor-next/editor@5.6.34
  - @wangeditor-next/yjs@0.1.32

## 0.1.44

### Patch Changes

- Updated dependencies [71397d4]
  - @wangeditor-next/editor@5.6.33
  - @wangeditor-next/yjs@0.1.31

## 0.1.43

### Patch Changes

- Updated dependencies [aa01136]
  - @wangeditor-next/editor@5.6.32

## 0.1.42

### Patch Changes

- Updated dependencies [3f6d567]
  - @wangeditor-next/editor@5.6.31

## 0.1.41

### Patch Changes

- Updated dependencies [c60e0e2]
  - @wangeditor-next/editor@5.6.30
  - @wangeditor-next/yjs@0.1.30

## 0.1.40

### Patch Changes

- Updated dependencies [76fb46e]
  - @wangeditor-next/editor@5.6.29
  - @wangeditor-next/yjs@0.1.29

## 0.1.39

### Patch Changes

- Updated dependencies [53fcee8]
  - @wangeditor-next/editor@5.6.28
  - @wangeditor-next/yjs@0.1.28

## 0.1.38

### Patch Changes

- Updated dependencies [31f0207]
  - @wangeditor-next/editor@5.6.27

## 0.1.37

### Patch Changes

- Updated dependencies [d1d8246]
  - @wangeditor-next/editor@5.6.26
  - @wangeditor-next/yjs@0.1.27

## 0.1.36

### Patch Changes

- Updated dependencies [592c7b6]
  - @wangeditor-next/editor@5.6.25

## 0.1.35

### Patch Changes

- Updated dependencies [76819e1]
  - @wangeditor-next/editor@5.6.24

## 0.1.34

### Patch Changes

- Updated dependencies [f4e759e]
  - @wangeditor-next/editor@5.6.23

## 0.1.33

### Patch Changes

- Updated dependencies [7225111]
  - @wangeditor-next/editor@5.6.22
  - @wangeditor-next/yjs@0.1.26

## 0.1.32

### Patch Changes

- Updated dependencies [2099e64]
  - @wangeditor-next/editor@5.6.21
  - @wangeditor-next/yjs@0.1.25

## 0.1.31

### Patch Changes

- Updated dependencies [8c762a9]
  - @wangeditor-next/editor@5.6.20

## 0.1.30

### Patch Changes

- Updated dependencies [5fa2a72]
  - @wangeditor-next/editor@5.6.19
  - @wangeditor-next/yjs@0.1.24

## 0.1.29

### Patch Changes

- Updated dependencies [ad3d49b]
  - @wangeditor-next/editor@5.6.18

## 0.1.28

### Patch Changes

- Updated dependencies [230e46d]
  - @wangeditor-next/editor@5.6.17

## 0.1.27

### Patch Changes

- Updated dependencies [33d87c9]
  - @wangeditor-next/editor@5.6.16

## 0.1.26

### Patch Changes

- Updated dependencies [5bbff78]
- Updated dependencies [7b80f5d]
  - @wangeditor-next/editor@5.6.15
  - @wangeditor-next/yjs@0.1.23

## 0.1.25

### Patch Changes

- Updated dependencies [af6b10e]
  - @wangeditor-next/editor@5.6.14
  - @wangeditor-next/yjs@0.1.22

## 0.1.24

### Patch Changes

- Updated dependencies [9fb698d]
  - @wangeditor-next/editor@5.6.13
  - @wangeditor-next/yjs@0.1.21

## 0.1.23

### Patch Changes

- Updated dependencies [11135d9]
  - @wangeditor-next/editor@5.6.12

## 0.1.22

### Patch Changes

- Updated dependencies [51f9221]
  - @wangeditor-next/editor@5.6.11

## 0.1.21

### Patch Changes

- Updated dependencies [258e365]
  - @wangeditor-next/core@1.7.21
  - @wangeditor-next/editor@5.6.10
  - @wangeditor-next/yjs@0.1.19

## 0.1.20

### Patch Changes

- Updated dependencies [58022b2]
  - @wangeditor-next/editor@5.6.9
  - @wangeditor-next/core@1.7.20
  - @wangeditor-next/yjs@0.1.18

## 0.1.19

### Patch Changes

- Updated dependencies [85c2579]
  - @wangeditor-next/core@1.7.19
  - @wangeditor-next/editor@5.6.8
  - @wangeditor-next/yjs@0.1.17

## 0.1.18

### Patch Changes

- Updated dependencies [1e70838]
  - @wangeditor-next/core@1.7.18
  - @wangeditor-next/editor@5.6.7
  - @wangeditor-next/yjs@0.1.16

## 0.1.17

### Patch Changes

- Updated dependencies [f1848d5]
  - @wangeditor-next/editor@5.6.6
  - @wangeditor-next/core@1.7.17
  - @wangeditor-next/yjs@0.1.15

## 0.1.16

### Patch Changes

- Updated dependencies [a9982a5]
  - @wangeditor-next/core@1.7.16
  - @wangeditor-next/yjs@0.1.14

## 0.1.15

### Patch Changes

- Updated dependencies [5e1d59a]
  - @wangeditor-next/editor@5.6.5

## 0.1.14

### Patch Changes

- Updated dependencies [dc5dea1]
  - @wangeditor-next/core@1.7.15
  - @wangeditor-next/yjs@0.1.13

## 0.1.13

### Patch Changes

- Updated dependencies [3ed8ab9]
  - @wangeditor-next/core@1.7.14
  - @wangeditor-next/yjs@0.1.12

## 0.1.12

### Patch Changes

- Updated dependencies [c18aa53]
  - @wangeditor-next/core@1.7.13
  - @wangeditor-next/editor@5.6.4
  - @wangeditor-next/yjs@0.1.11

## 0.1.11

### Patch Changes

- c0cfd9c: 254 在windows上搭建webview2或者electron客户端使用wangeditor和搜狗输入法执行特定步骤会出现异常
- Updated dependencies [c0cfd9c]
  - @wangeditor-next/editor@5.6.3
  - @wangeditor-next/core@1.7.12
  - @wangeditor-next/yjs@0.1.10

## 0.1.10

### Patch Changes

- ceeb138: fix path resolve warning
- Updated dependencies [ceeb138]
  - @wangeditor-next/editor@5.6.2
  - @wangeditor-next/core@1.7.11
  - @wangeditor-next/yjs@0.1.9

## 0.1.9

### Patch Changes

- Updated dependencies [3dbff77]
  - @wangeditor-next/core@1.7.10
  - @wangeditor-next/yjs@0.1.8

## 0.1.8

### Patch Changes

- Updated dependencies [eea16b2]
  - @wangeditor-next/core@1.7.9
  - @wangeditor-next/editor@5.6.1
  - @wangeditor-next/yjs@0.1.7

## 1.0.0

### Patch Changes

- Updated dependencies [739f925]
  - @wangeditor-next/editor@5.6.0

## 0.1.6

### Patch Changes

- Updated dependencies [f111276]
  - @wangeditor-next/core@1.7.8
  - @wangeditor-next/yjs@0.1.6

## 0.1.5

### Patch Changes

- ac57da1: refactor test and build depts
- Updated dependencies [ac57da1]
  - @wangeditor-next/core@1.7.7
  - @wangeditor-next/editor@5.5.8
  - @wangeditor-next/yjs@0.1.5

## 0.1.4

### Patch Changes

- c7ef2d0: refactor by new eslint rule
- Updated dependencies [c7ef2d0]
  - @wangeditor-next/core@1.7.6
  - @wangeditor-next/yjs@0.1.4
  - @wangeditor-next/editor@5.5.7

## 0.1.3

### Patch Changes

- Updated dependencies [7d067a0]
  - @wangeditor-next/core@1.7.5
  - @wangeditor-next/yjs@0.1.3

## 0.1.2

### Patch Changes

- Updated dependencies [94f8470]
  - @wangeditor-next/editor@5.5.6

## 0.1.1

### Patch Changes

- 52340bc: refactor workflow
- Updated dependencies [52340bc]
  - @wangeditor-next/core@1.7.4
  - @wangeditor-next/editor@5.5.5
  - @wangeditor-next/yjs@0.1.2
