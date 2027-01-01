# @wangeditor-next/plugin-float-image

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

- 3475c5b: Keep the Snabbdom JSX factory in published ESM and UMD builds. Fix `jsx is not defined` when rendering images with the float-image plugin or using the affected modules independently.
  - @wangeditor-next/editor@6.6.1

## 6.6.0

### Minor Changes

- e8de811: Support native image lazy loading. Image elements now keep the `<img loading="lazy|eager">` attribute through `setHtml`/paste parsing, editor rendering and `getHtml`, and the new opt-in `MENU_CONF.insertImage.loading` option sets it on newly inserted and uploaded images. Unsupported values are ignored and nothing changes when the option is not set.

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

- 12f4986: Add a unified `imageResize` configuration for image resize units and validation across editor resize actions.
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

- f035f0d: Use the documented public globals for internal UMD dependencies.
- Updated dependencies [2090ba7]
  - @wangeditor-next/editor@6.2.0

## 6.1.1

### Patch Changes

- Updated dependencies [05984bf]
  - @wangeditor-next/editor@6.1.1

## 3.0.0

### Patch Changes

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

- Updated dependencies [8a8ae86]
  - @wangeditor-next/editor@5.7.7

## 2.0.6

### Patch Changes

- f8d9577: Align Slate to `^0.124.0` across the monorepo to avoid mixed Slate type sources.
  - upgrade all internal `slate` dependency and peer dependency ranges from `^0.123.0` to `^0.124.0`
  - remove dual installation of `slate@0.123.x` and `slate@0.124.x` in workspace builds
  - fix `@wangeditor-next/yjs-for-react` build failures caused by cross-version Slate type incompatibilities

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
  - @wangeditor-next/editor@5.7.0

## 1.0.41

### Patch Changes

- @wangeditor-next/editor@5.6.56

## 1.0.40

### Patch Changes

- @wangeditor-next/editor@5.6.55

## 1.0.39

### Patch Changes

- Updated dependencies [2da282d]
- Updated dependencies [3bdc0b7]
- Updated dependencies [2c68112]
  - @wangeditor-next/editor@5.6.54

## 1.0.38

### Patch Changes

- Updated dependencies [00d1de8]
  - @wangeditor-next/editor@5.6.53

## 1.0.37

### Patch Changes

- Updated dependencies [2d02268]
  - @wangeditor-next/editor@5.6.52

## 1.0.36

### Patch Changes

- 5150062: Upgrade the Slate dependency line to `slate@^0.123.0` and `slate-history@^0.115.0`, and realign wangEditor's DOM bridge, selection sync, and composition handling with current Slate behavior.

  This release also fixes regressions around full-document delete normalization, selectionchange handling in `Document | ShadowRoot`, and related list / paste / image / code-block flows covered by the workspace E2E suite.

- Updated dependencies [015c192]
- Updated dependencies [5150062]
  - @wangeditor-next/editor@5.6.51

## 1.0.35

### Patch Changes

- Updated dependencies [160e5a3]
  - @wangeditor-next/editor@5.6.50

## 1.0.34

### Patch Changes

- Updated dependencies [dd1b701]
  - @wangeditor-next/editor@5.6.49

## 1.0.33

### Patch Changes

- Updated dependencies [6b823fa]
  - @wangeditor-next/editor@5.6.48

## 1.0.32

### Patch Changes

- Updated dependencies [5aeb10f]
  - @wangeditor-next/editor@5.6.47

## 1.0.31

### Patch Changes

- Updated dependencies [b6e16d5]
  - @wangeditor-next/editor@5.6.46

## 1.0.30

### Patch Changes

- Updated dependencies [7808410]
  - @wangeditor-next/editor@5.6.45

## 1.0.29

### Patch Changes

- Updated dependencies [f6e1fda]
  - @wangeditor-next/editor@5.6.44

## 1.0.28

### Patch Changes

- Updated dependencies [ad751aa]
- Updated dependencies [ad751aa]
  - @wangeditor-next/editor@5.6.43

## 1.0.27

### Patch Changes

- Updated dependencies [a37ae4b]
  - @wangeditor-next/editor@5.6.42

## 1.0.26

### Patch Changes

- Updated dependencies [cc355f3]
  - @wangeditor-next/editor@5.6.41

## 1.0.25

### Patch Changes

- a4b6fd8: chore: add rollup package link
- Updated dependencies [e204312]
- Updated dependencies [a4b6fd8]
  - @wangeditor-next/editor@5.6.40

## 1.0.24

### Patch Changes

- Updated dependencies [b557818]
  - @wangeditor-next/editor@5.6.39

## 1.0.23

### Patch Changes

- Updated dependencies [a28a86f]
  - @wangeditor-next/editor@5.6.38

## 1.0.22

### Patch Changes

- Updated dependencies [2b8635e]
  - @wangeditor-next/editor@5.6.37

## 1.0.21

### Patch Changes

- Updated dependencies [6c7e34d]
  - @wangeditor-next/editor@5.6.36

## 1.0.20

### Patch Changes

- Updated dependencies [09fa830]
  - @wangeditor-next/editor@5.6.35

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

## 0.1.12

### Patch Changes

- Updated dependencies [5bbff78]
- Updated dependencies [7b80f5d]
  - @wangeditor-next/editor@5.6.15

## 0.1.11

### Patch Changes

- Updated dependencies [af6b10e]
  - @wangeditor-next/editor@5.6.14

## 0.1.10

### Patch Changes

- 08fbf75: upgrade stable version

## 0.1.9

### Patch Changes

- Updated dependencies [9fb698d]
  - @wangeditor-next/editor@5.6.13

## 0.1.8

### Patch Changes

- Updated dependencies [11135d9]
  - @wangeditor-next/editor@5.6.12

## 0.1.7

### Patch Changes

- Updated dependencies [51f9221]
  - @wangeditor-next/editor@5.6.11

## 0.1.6

### Patch Changes

- Updated dependencies [258e365]
  - @wangeditor-next/editor@5.6.10

## 0.1.5

### Patch Changes

- Updated dependencies [58022b2]
  - @wangeditor-next/editor@5.6.9

## 0.1.4

### Patch Changes

- Updated dependencies [85c2579]
  - @wangeditor-next/editor@5.6.8

## 0.1.3

### Patch Changes

- Updated dependencies [1e70838]
  - @wangeditor-next/editor@5.6.7
