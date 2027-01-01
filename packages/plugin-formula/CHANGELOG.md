# @wangeditor-next/plugin-formula

## 6.7.6

### Patch Changes

- @wangeditor-next/editor@6.7.6

## 6.7.5

### Patch Changes

- @wangeditor-next/editor@6.7.5

## 6.7.4

### Patch Changes

- @wangeditor-next/editor@6.7.4

## 6.7.3

### Patch Changes

- @wangeditor-next/editor@6.7.3

## 6.7.2

### Patch Changes

- c2f4f4b: Upgrade the `katex` devDependency to ^0.19.1 and widen the `katex` peer range to `^0.16.0 || >=0.18.2 <0.18.11 || ^0.19.0`. Version 0.18.11 is deprecated upstream ("Accidentally published with breaking changes") and is excluded explicitly, while 0.16.x and 0.18.2-0.18.10 stay accepted so existing consumers do not hit new peer conflicts.
  - @wangeditor-next/editor@6.7.2

## 6.7.1

### Patch Changes

- @wangeditor-next/editor@6.7.1

## 6.7.0

### Patch Changes

- @wangeditor-next/editor@6.7.0

## 6.6.2

### Patch Changes

- @wangeditor-next/editor@6.6.2

## 6.6.1

### Patch Changes

- @wangeditor-next/editor@6.6.1

## 6.6.0

### Patch Changes

- @wangeditor-next/editor@6.6.0

## 6.5.2

### Patch Changes

- @wangeditor-next/editor@6.5.2

## 6.5.1

### Patch Changes

- @wangeditor-next/editor@6.5.1

## 6.5.0

### Minor Changes

- 527fcba: Modernize the workspace toolchain and expand Slate support to ^0.124.0 || ^0.126.2 while retaining the existing Vue, React, Uppy, Yjs and Snabbdom consumer peer ranges. Keep the release in the 6.x product line without a content-schema migration.

  The Vue adapter keeps Vue 3.0-compatible runtime helpers and declarations, and table resize flags retain their nullable public types. Uppy 6 and i18next 26 are deferred; the full editor continues to use Uppy 5 and i18next 23. Development tooling and collaboration demos use the newer Vite, Vitest, TypeScript, React, Vue, Yjs, y-websocket and UnoCSS integrations. See docs/dependency-modernization.md for supported versions, validation and rollback.

### Patch Changes

- 80d52cb: Bundle and resolve Nano ID 5.1.16 or newer to include fixes for invalid-size denial of service and integer overflow. Retain the existing ^5.0.0 modular peer contract and no-argument ID generation API; modular consumers should update their installed Nano ID to the patched version.
- Updated dependencies [0421701]
- Updated dependencies [527fcba]
- Updated dependencies [80d52cb]
  - @wangeditor-next/editor@6.5.0

## 6.4.3

### Patch Changes

- 0835b1a: Replace the remaining package Rollup builds with tsdown/Rolldown while preserving ESM, UMD, CSS, multi-entry, and declaration entrypoints.
- Updated dependencies [a60cb9f]
- Updated dependencies [89843da]
- Updated dependencies [0835b1a]
  - @wangeditor-next/editor@6.4.3

## 6.4.2

### Patch Changes

- cd0137a: fix(plugin-formula): preserve formula editing after focus is restored
- Updated dependencies [12f4986]
  - @wangeditor-next/editor@6.4.2

## 6.4.1

### Patch Changes

- @wangeditor-next/editor@6.4.1

## 6.4.0

### Patch Changes

- @wangeditor-next/editor@6.4.0

## 6.3.0

### Patch Changes

- Updated dependencies [8f210be]
  - @wangeditor-next/editor@6.3.0

## 6.2.0

### Patch Changes

- 133819f: Fix published package entrypoint metadata and validate generated artifact paths.
- f035f0d: Use the documented public globals for internal UMD dependencies.
- Updated dependencies [2090ba7]
  - @wangeditor-next/editor@6.2.0

## 6.1.1

### Patch Changes

- Updated dependencies [05984bf]
  - @wangeditor-next/editor@6.1.1

## 3.0.0

### Patch Changes

- c9898cf: Keep long formulas and their edit modal within the editor's visible bounds.
- Updated dependencies [79cf24b]
- Updated dependencies [f60d3a7]
- Updated dependencies [588b6d3]
  - @wangeditor-next/editor@6.0.0

## 2.0.8

### Patch Changes

- a341fd2: chore: relax internal peer dependency ranges to reduce forced lockstep upgrades.
  - @wangeditor-next/editor@5.7.8

## 2.0.7

### Patch Changes

- dc64615: fix formula absolute value delimiter rendering by switching formula card output to htmlAndMathml and documenting required css import
- Updated dependencies [8a8ae86]
  - @wangeditor-next/editor@5.7.7

## 2.0.6

### Patch Changes

- Updated dependencies [f8d9577]
- Updated dependencies [0459fb2]
  - @wangeditor-next/editor@5.7.6

## 2.0.5

### Patch Changes

- Updated dependencies [42d5803]
  - @wangeditor-next/editor@5.7.5

## 2.0.4

### Patch Changes

- Updated dependencies [0b21edf]
- Updated dependencies [008047e]
- Updated dependencies [438ab1c]
  - @wangeditor-next/editor@5.7.4

## 2.0.3

### Patch Changes

- Updated dependencies [d311c7a]
- Updated dependencies [6641948]
- Updated dependencies [edc17af]
- Updated dependencies [b2c0fa7]
- Updated dependencies [e90bd5b]
  - @wangeditor-next/editor@5.7.3

## 2.0.2

### Patch Changes

- Updated dependencies [38532c2]
- Updated dependencies [ff0ba6a]
  - @wangeditor-next/editor@5.7.2

## 2.0.1

### Patch Changes

- Updated dependencies [148253e]
- Updated dependencies [0c091d0]
  - @wangeditor-next/editor@5.7.1

## 2.0.0

### Patch Changes

- Updated dependencies [fe22817]
- Updated dependencies [d51d961]
  - @wangeditor-next/editor@5.7.0

## 1.0.42

### Patch Changes

- @wangeditor-next/editor@5.6.56

## 1.0.41

### Patch Changes

- @wangeditor-next/editor@5.6.55

## 1.0.40

### Patch Changes

- Updated dependencies [2da282d]
- Updated dependencies [3bdc0b7]
- Updated dependencies [2c68112]
  - @wangeditor-next/editor@5.6.54

## 1.0.39

### Patch Changes

- Updated dependencies [00d1de8]
  - @wangeditor-next/editor@5.6.53

## 1.0.38

### Patch Changes

- Updated dependencies [2d02268]
  - @wangeditor-next/editor@5.6.52

## 1.0.37

### Patch Changes

- Updated dependencies [015c192]
- Updated dependencies [5150062]
  - @wangeditor-next/editor@5.6.51

## 1.0.36

### Patch Changes

- Updated dependencies [160e5a3]
  - @wangeditor-next/editor@5.6.50

## 1.0.35

### Patch Changes

- Updated dependencies [dd1b701]
  - @wangeditor-next/editor@5.6.49

## 1.0.34

### Patch Changes

- Updated dependencies [6b823fa]
  - @wangeditor-next/editor@5.6.48

## 1.0.33

### Patch Changes

- Updated dependencies [5aeb10f]
  - @wangeditor-next/editor@5.6.47

## 1.0.32

### Patch Changes

- Updated dependencies [b6e16d5]
  - @wangeditor-next/editor@5.6.46

## 1.0.31

### Patch Changes

- Updated dependencies [7808410]
  - @wangeditor-next/editor@5.6.45

## 1.0.30

### Patch Changes

- Updated dependencies [f6e1fda]
  - @wangeditor-next/editor@5.6.44

## 1.0.29

### Patch Changes

- Updated dependencies [ad751aa]
- Updated dependencies [ad751aa]
  - @wangeditor-next/editor@5.6.43

## 1.0.28

### Patch Changes

- Updated dependencies [a37ae4b]
  - @wangeditor-next/editor@5.6.42

## 1.0.27

### Patch Changes

- Updated dependencies [cc355f3]
  - @wangeditor-next/editor@5.6.41

## 1.0.26

### Patch Changes

- a4b6fd8: chore: add rollup package link
- Updated dependencies [e204312]
- Updated dependencies [a4b6fd8]
  - @wangeditor-next/editor@5.6.40

## 1.0.25

### Patch Changes

- Updated dependencies [b557818]
  - @wangeditor-next/editor@5.6.39

## 1.0.24

### Patch Changes

- Updated dependencies [a28a86f]
  - @wangeditor-next/editor@5.6.38

## 1.0.23

### Patch Changes

- 2b8635e: revert native-shime 乾坤适配
- Updated dependencies [2b8635e]
  - @wangeditor-next/editor@5.6.37

## 1.0.22

### Patch Changes

- Updated dependencies [6c7e34d]
  - @wangeditor-next/editor@5.6.36

## 1.0.21

### Patch Changes

- Updated dependencies [09fa830]
  - @wangeditor-next/editor@5.6.35

## 1.0.20

### Patch Changes

- 8516327: fix: fix the way to get the original HTMLElement to ensure compatibility in the qiankun environment

## 1.0.19

### Patch Changes

- Updated dependencies [1450d35]
  - @wangeditor-next/editor@5.6.34

## 1.0.18

### Patch Changes

- Updated dependencies [71397d4]
  - @wangeditor-next/editor@5.6.33

## 1.0.17

### Patch Changes

- Updated dependencies [aa01136]
  - @wangeditor-next/editor@5.6.32

## 1.0.16

### Patch Changes

- Updated dependencies [3f6d567]
  - @wangeditor-next/editor@5.6.31

## 1.0.15

### Patch Changes

- Updated dependencies [c60e0e2]
  - @wangeditor-next/editor@5.6.30

## 1.0.14

### Patch Changes

- Updated dependencies [76fb46e]
  - @wangeditor-next/editor@5.6.29

## 1.0.13

### Patch Changes

- Updated dependencies [53fcee8]
  - @wangeditor-next/editor@5.6.28

## 1.0.12

### Patch Changes

- Updated dependencies [31f0207]
  - @wangeditor-next/editor@5.6.27

## 1.0.11

### Patch Changes

- Updated dependencies [d1d8246]
  - @wangeditor-next/editor@5.6.26

## 1.0.10

### Patch Changes

- Updated dependencies [592c7b6]
  - @wangeditor-next/editor@5.6.25

## 1.0.9

### Patch Changes

- Updated dependencies [76819e1]
  - @wangeditor-next/editor@5.6.24

## 1.0.8

### Patch Changes

- Updated dependencies [f4e759e]
  - @wangeditor-next/editor@5.6.23

## 1.0.7

### Patch Changes

- Updated dependencies [7225111]
  - @wangeditor-next/editor@5.6.22

## 1.0.6

### Patch Changes

- Updated dependencies [2099e64]
  - @wangeditor-next/editor@5.6.21

## 1.0.5

### Patch Changes

- Updated dependencies [8c762a9]
  - @wangeditor-next/editor@5.6.20

## 1.0.4

### Patch Changes

- Updated dependencies [5fa2a72]
  - @wangeditor-next/editor@5.6.19

## 1.0.3

### Patch Changes

- Updated dependencies [ad3d49b]
  - @wangeditor-next/editor@5.6.18

## 1.0.2

### Patch Changes

- Updated dependencies [230e46d]
  - @wangeditor-next/editor@5.6.17

## 1.0.1

### Patch Changes

- Updated dependencies [33d87c9]
  - @wangeditor-next/editor@5.6.16

## 1.0.0

### Major Changes

- 7b050b7: publish first major version

## 0.1.0

### Minor Changes

- 5b24c79: fix(formula): add mathml output config

## 0.0.11

### Patch Changes

- Updated dependencies [5bbff78]
- Updated dependencies [7b80f5d]
  - @wangeditor-next/editor@5.6.15

## 0.0.10

### Patch Changes

- e40c0c9: chore: delete static css import
- e40c0c9: chore(plugin-formula): add esm build plugins

## 0.0.8

### Patch Changes

- 7b22f2d: chore(plugin-formula): add esm build plugins

## 0.0.7

### Patch Changes

- Updated dependencies [af6b10e]
  - @wangeditor-next/editor@5.6.14

## 0.0.6

### Patch Changes

- 08fbf75: upgrade stable version

## 0.0.5

### Patch Changes

- Updated dependencies [9fb698d]
  - @wangeditor-next/editor@5.6.13

## 0.0.4

### Patch Changes

- Updated dependencies [11135d9]
  - @wangeditor-next/editor@5.6.12

## 0.0.3

### Patch Changes

- Updated dependencies [51f9221]
  - @wangeditor-next/editor@5.6.11

## 0.0.2

### Patch Changes

- ef5bf4e: chore(deps): update dependency katex to ^0.16.0 [security]

## 0.0.1

### Patch Changes

- 10a40d1: feat: add formula plugin
