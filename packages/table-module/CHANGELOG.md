# Change Log

## 6.7.6

### Patch Changes

- @wangeditor-next/core@6.7.6

## 6.7.5

### Patch Changes

- e5af147: Release table ResizeObservers per editor instance when the editor is destroyed, and ignore stale resize callbacks from destroyed editors.
- Updated dependencies [c0c5545]
  - @wangeditor-next/core@6.7.5

## 6.7.4

### Patch Changes

- 1c123c7: Keep unmodified Up and Down arrow navigation in the same column of ordinary single-line table cells on Linux desktop Chromium.
- Updated dependencies [fa9fe8f]
  - @wangeditor-next/core@6.7.4

## 6.7.3

### Patch Changes

- c58cc04: Preserve text, visible spaces and formatting when pasting inline HTML into a table cell, including when replacing a selection or approaching the editor's length limit. An empty paste leaves the selection intact.
- 5c3b313: Keep automatic table size measurements out of undo and redo, including in collaborative editors. Measured dimensions still update and sync. Manual column and row size changes remain undoable.
- Updated dependencies [c58cc04]
- Updated dependencies [5c3b313]
  - @wangeditor-next/core@6.7.3

## 6.7.2

### Patch Changes

- 39aeabf: fix(table): serialize rectangular table selections for Copy/Cut and keep the Cut source when the transfer cannot be verified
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

- d20b8f4: Preserve nested table paste structure and degrade unsupported nested cell blocks without losing their text.
- Updated dependencies [3d19733]
  - @wangeditor-next/core@6.5.2

## 6.5.1

### Patch Changes

- 4c89f4b: Fix table HTML serialization so void `col` elements are emitted without invalid closing tags.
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

- e3b81e6: Allow backspace to remove an empty paragraph immediately before a block void node in a table cell.
  - @wangeditor-next/core@6.4.1

## 6.4.0

### Minor Changes

- a733b35: Allow table cells to contain block descendants such as paragraphs and lists while preserving legacy text-only cells through normalization and HTML round trips. Core now exposes HTML-to-content conversion and a composable initial-content transform hook for modules that need boundary migrations.
- 85dbfdd: Allow table cells to preserve and accept video and code-block content while rejecting unsupported custom blocks and nested tables.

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

## 3.0.10

### Patch Changes

- c3c8574: Display multi-cell table selections as a visible outer border without covering custom cell backgrounds.
- Updated dependencies [cc95abb]
  - @wangeditor-next/core@1.9.8

## 3.0.9

### Patch Changes

- 96541bb: Remove monorepo-only imports from published declarations and expose subpath declaration mappings for
  TypeScript consumers using classic Node module resolution.
- Updated dependencies [96541bb]
  - @wangeditor-next/core@1.9.7

## 3.0.8

### Patch Changes

- 79cf24b: Keep cross-cell mouse selection anchored when wrapped table content or resize hotzones cause the
  browser's native range to collapse. Text selection inside a single cell remains unchanged.
- f60d3a7: Fix row and column resize handles after `setHtml` when the current selection is outside the table.

  Table measurement and resizer state now update the rendered table by its Slate path. Row dragging also
  keeps the target table path captured on pointer down, so imported tables expose working resize handles
  without first selecting a cell.

- Updated dependencies [c9898cf]
  - @wangeditor-next/core@1.9.6

## 3.0.7

### Patch Changes

- c3c8def: Improve table and cell property modal behavior.

## 3.0.6

### Patch Changes

- 1386985: Fix table HTML export so numeric table heights include a CSS unit.

## 3.0.5

### Patch Changes

- b142e71: Fix column resizing for tables without an explicit height.
- Updated dependencies [1e4c59f]
  - @wangeditor-next/core@1.9.5

## 3.0.4

### Patch Changes

- 0cfccda: Fix Word table imports so percentage column widths are converted to usable pixel widths.

## 3.0.3

### Patch Changes

- f510bbb: Fix Word table imports so `pt` column widths are converted to CSS pixels.
- 370bc8b: Improve table and cell property modal controls.

## 3.0.2

### Patch Changes

- 4acff46: Fix table import for `width:auto; table-layout: fixed` HTML so initial column widths are auto-fitted from rendered content when no explicit column/cell widths are provided.
- a341fd2: chore: relax internal peer dependency ranges to reduce forced lockstep upgrades.
- c26cea3: Fix regression in table full-width workflow: `tableFullWidth` now toggles between `100%` and `auto`, and manual column resize in `100%` mode switches table width back to `auto` while applying rendered-width-based column updates.
- Updated dependencies [5efc385]
  - @wangeditor-next/core@1.9.2

## 3.0.1

### Patch Changes

- 8a8ae86: feat(table): add configurable width export mode for table html
  - Added `insertTable.widthExportMode` with `adaptive | explicit`.
  - Default mode remains `explicit` for backward compatibility.
  - `adaptive` mode can be enabled to keep `width:auto` on table export.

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

- ef9d73d: add configurable table column insert position (before/after current column)
- 95660ea: fix table caption parse/render/toHtml round-trip support
- Updated dependencies [ef9d73d]
  - @wangeditor-next/core@1.8.5

## 2.0.4

### Patch Changes

- 438ab1c: fix(table): make `tableFullWidth` switch table nodes to responsive `width: 100%` mode instead of one-time pixel recalculation, and add regression coverage for width round-trip plus container-resize behavior.
- Updated dependencies [0b21edf]
- Updated dependencies [db75eaf]
- Updated dependencies [69125f8]
- Updated dependencies [dcf7a98]
- Updated dependencies [008047e]
  - @wangeditor-next/core@1.8.4

## 2.0.3

### Patch Changes

- d311c7a: Fix first-node table lifecycle by removing the prepended empty paragraph workaround and making `clear()` reliably reset content when table is the first top-level node.

  Add regressions for issue #47 to ensure first inserted table can be removed via select-all delete/cut and that setHtml fully replaces previous table content.

- 18d2ae5: Flush pending throttled column-resize movement on mouseup so fast drag operations reliably apply the final column width.
- edc17af: Fix table column resize after `setHtml` when the current selection is outside the table.

  Column drag now captures the target table path on `mousedown` and keeps using
  that path during `mousemove`, instead of looking up the table from current
  selection state. This keeps full-width table column resize usable after
  `setHtml` without requiring an extra click inside a cell first.

- 9aa2987: Fix table multi-cell cut behavior so cutting selected cells clears content without merging cells or corrupting table structure.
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

- ff0ba6a: Fix table row-resize hotspot alignment after table cell content expands.

  The row resize UI now follows real DOM row heights (captured via table resize
  observation) instead of stale model defaults, so hovering and dragging the row
  bottom border stays accurate even when a cell grows taller from wrapped text.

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

## 1.6.67

### Patch Changes

- e8ba2d8: Export fixed-layout tables with an explicit table width when column widths are known, so `colgroup`
  constraints continue to work after rendering the HTML outside the editor.
- de690f3: Normalize table-cell soft line breaks to use standard `\n` handling so pressing `Enter` in a cell
  keeps the caret visible, serializes back to `<br>`, and avoids leaking `\r` into editor content.
- Updated dependencies [b260572]
  - @wangeditor-next/core@1.7.51

## 1.6.66

### Patch Changes

- 656898f: Fix pasted Excel and WPS tables dropping non-first columns when clipboard HTML uses
  `<col span>` to describe repeated column widths.

## 1.6.65

### Patch Changes

- 3bdc0b7: Preserve Excel-imported table cells that use `display:none` styles but still contain content.
- Updated dependencies [2da282d]
- Updated dependencies [2c68112]
  - @wangeditor-next/core@1.7.50

## 1.6.64

### Patch Changes

- Updated dependencies [00d1de8]
  - @wangeditor-next/core@1.7.49

## 1.6.63

### Patch Changes

- Updated dependencies [2d02268]
  - @wangeditor-next/core@1.7.48

## 1.6.62

### Patch Changes

- 5150062: Upgrade the Slate dependency line to `slate@^0.123.0` and `slate-history@^0.115.0`, and realign wangEditor's DOM bridge, selection sync, and composition handling with current Slate behavior.

  This release also fixes regressions around full-document delete normalization, selectionchange handling in `Document | ShadowRoot`, and related list / paste / image / code-block flows covered by the workspace E2E suite.

- Updated dependencies [f52436a]
- Updated dependencies [f6836b6]
- Updated dependencies [015c192]
- Updated dependencies [5150062]
  - @wangeditor-next/core@1.7.47

## 1.6.61

### Patch Changes

- d672332: Preserve line breaks when importing table cell content from Word-like HTML paragraphs.
- b8810ee: Preserve `colgroup` column widths when importing tables with merged cells so adjusted table widths survive `getHtml` and `setHtml` round-trips.
- Updated dependencies [943a933]
- Updated dependencies [1a859f0]
- Updated dependencies [890a8b5]
- Updated dependencies [c10a734]
- Updated dependencies [c47ad92]
- Updated dependencies [56e2d9a]
  - @wangeditor-next/core@1.7.46

## 1.6.60

### Patch Changes

- dd1b701: fix(table-module): fix the borderWidth of table copied from Safari(#146)
- abbac6e: fix(table-module): 修复多选table-cell时，鼠标触发到设置cell宽度的border，会导致选中丢失的问题

## 1.6.59

### Patch Changes

- 5aeb10f: feat(yjs): add yjs-for-vue(#165)

## 1.6.58

### Patch Changes

- 7808410: feat(table): 添加行拖动和调整高度功能
- Updated dependencies [fdd0544]
- Updated dependencies [e320246]
- Updated dependencies [7808410]
  - @wangeditor-next/core@1.7.45

## 1.6.57

### Patch Changes

- acff6e3: 修改宽度拖拽逻辑
- Updated dependencies [f6e1fda]
  - @wangeditor-next/core@1.7.44

## 1.6.56

### Patch Changes

- fbf1afc: fix(table-module/per-parse-html): 修复执行setHtml命令时，丢失td样式的问题(#665)
- ad751aa: chore: 移除多个包中的lodash.isequal依赖
- ad751aa: chore: 移除多个包中的lodash.isequal依赖
- Updated dependencies [06ebf22]
- Updated dependencies [ad751aa]
- Updated dependencies [ad751aa]
  - @wangeditor-next/core@1.7.43

## 1.6.55

### Patch Changes

- Updated dependencies [a37ae4b]
  - @wangeditor-next/core@1.7.42

## 1.6.54

### Patch Changes

- cc355f3: fix: 宽度拖拽调整获取当前选中的表格或容器宽度

## 1.6.53

### Patch Changes

- e204312: fix: 宽度自适应获取当前选中的表格容器宽度，防止文档多表格时获取到其它表格容器元素和兼容高版本node.js
- a4b6fd8: chore: add rollup package link
- Updated dependencies [a4b6fd8]
  - @wangeditor-next/core@1.7.41

## 1.6.52

### Patch Changes

- b557818: 表格自适应功能优化、表格样式统一、codelang 类型纠正
- Updated dependencies [d000e3f]
  - @wangeditor-next/core@1.7.40

## 1.6.51

### Patch Changes

- a28a86f: revert: 回退 table module fullwidth 更改

## 1.6.50

### Patch Changes

- 22548a3: fix(table-moudle): 优化单元格和表格拖拽调整宽度逻辑，兼容word2019，2021表格，调整合并单元省略隐藏td符合html格式，提升整体使用体验
- Updated dependencies [2b8635e]
  - @wangeditor-next/core@1.7.39

## 1.6.49

### Patch Changes

- 68bc0e0: 修复:setNodes批量操作时排除合并单元格的场景，避免误批量操作导致合并单元格异常

## 1.6.48

### Patch Changes

- 5e7bfdf: 修复表格批量选择时使用选择范围+标准API替代直接节点操作，解决工具栏状态和格式延续问题
- Updated dependencies [5e7bfdf]
  - @wangeditor-next/core@1.7.38

## 1.6.47

### Patch Changes

- 8c91da0: 修复表格批量选择功能中的样式和变换操作
  - 修复了表格批量选择时 addMark 和 removeMark 方法的处理逻辑
  - 修复了 Transforms.setNodes 在表格批量选择场景下的行为
  - 改进了基础模块（颜色、对齐、行高等）与表格批量选择的集成
  - 添加了完整的测试覆盖，确保功能稳定性
  - 扩展了编辑器接口，支持 getTableSelection 方法

- Updated dependencies [8c91da0]
  - @wangeditor-next/core@1.7.37

## 1.6.46

### Patch Changes

- Updated dependencies [54e958e]
  - @wangeditor-next/core@1.7.36

## 1.6.45

### Patch Changes

- Updated dependencies [e6f4533]
  - @wangeditor-next/core@1.7.35

## 1.6.44

### Patch Changes

- Updated dependencies [1450d35]
  - @wangeditor-next/core@1.7.34

## 1.6.43

### Patch Changes

- Updated dependencies [71397d4]
  - @wangeditor-next/core@1.7.33

## 1.6.42

### Patch Changes

- 3f6d567: fix(table): allow parsing for TH elements in table module

## 1.6.41

### Patch Changes

- Updated dependencies [c60e0e2]
  - @wangeditor-next/core@1.7.32

## 1.6.40

### Patch Changes

- Updated dependencies [76fb46e]
  - @wangeditor-next/core@1.7.31

## 1.6.39

### Patch Changes

- Updated dependencies [53fcee8]
  - @wangeditor-next/core@1.7.30

## 1.6.38

### Patch Changes

- 31f0207: fix(table): improve type handling for table-cell elements in parseRowHtml function

## 1.6.37

### Patch Changes

- Updated dependencies [d1d8246]
  - @wangeditor-next/core@1.7.29

## 1.6.36

### Patch Changes

- 592c7b6: fix(table): add colLength judge

## 1.6.35

### Patch Changes

- 76819e1: fix(table): table tdList first column default width

## 1.6.34

### Patch Changes

- f4e759e: 375 复制excel数据到编辑器中格式错乱

## 1.6.33

### Patch Changes

- Updated dependencies [7225111]
  - @wangeditor-next/core@1.7.28

## 1.6.32

### Patch Changes

- Updated dependencies [2099e64]
  - @wangeditor-next/core@1.7.27

## 1.6.31

### Patch Changes

- Updated dependencies [5fa2a72]
  - @wangeditor-next/core@1.7.26

## 1.6.30

### Patch Changes

- ad3d49b: fix(table): If followed by a table deleteforward is disabled

## 1.6.29

### Patch Changes

- d0bb5fc: feat: select table cell to set attributes

## 1.6.28

### Patch Changes

- 230e46d: fix table merge row show error

## 1.6.27

### Patch Changes

- Updated dependencies [7b80f5d]
  - @wangeditor-next/core@1.7.25

## 1.6.26

### Patch Changes

- Updated dependencies [af6b10e]
  - @wangeditor-next/core@1.7.24

## 1.6.25

### Patch Changes

- Updated dependencies [9fb698d]
  - @wangeditor-next/core@1.7.23

## 1.6.24

### Patch Changes

- 11135d9: - Fix incorrect nesting of tables within paragraph tags
  - Improve table cell interaction handling
  - Prevent node splitting on new lines
  - Handle deletion without affecting table structure
  - Enhance tab navigation between cells
  - Maintain document structure with proper paragraph placement

## 1.6.23

### Patch Changes

- 51f9221: fix(table): fill in the hidden table cell

## 1.6.22

### Patch Changes

- Updated dependencies [fa8b969]
  - @wangeditor-next/core@1.7.22

## 1.6.21

### Patch Changes

- Updated dependencies [258e365]
  - @wangeditor-next/core@1.7.21

## 1.6.20

### Patch Changes

- Updated dependencies [58022b2]
  - @wangeditor-next/core@1.7.20

## 1.6.19

### Patch Changes

- 85c2579: 278 bug选中区域同时选中了有序无序列表与表格单元格时进行删除操作后报错
- Updated dependencies [85c2579]
  - @wangeditor-next/core@1.7.19

## 1.6.18

### Patch Changes

- Updated dependencies [1e70838]
  - @wangeditor-next/core@1.7.18

## 1.6.17

### Patch Changes

- Updated dependencies [f1848d5]
  - @wangeditor-next/core@1.7.17

## 1.6.16

### Patch Changes

- Updated dependencies [a9982a5]
  - @wangeditor-next/core@1.7.16

## 1.6.15

### Patch Changes

- Updated dependencies [dc5dea1]
  - @wangeditor-next/core@1.7.15

## 1.6.14

### Patch Changes

- 3e84fb5: fix(table): when the selection is a div reselect

## 1.6.13

### Patch Changes

- 912c374: fix: setting cell width causes border to be lost

## 1.6.12

### Patch Changes

- Updated dependencies [3ed8ab9]
  - @wangeditor-next/core@1.7.14

## 1.6.11

### Patch Changes

- c18aa53: fix: 修复单元格内的换行在编辑模式下的视觉错误
- Updated dependencies [c18aa53]
  - @wangeditor-next/core@1.7.13

## 1.6.10

### Patch Changes

- c0cfd9c: 254 在windows上搭建webview2或者electron客户端使用wangeditor和搜狗输入法执行特定步骤会出现异常
- Updated dependencies [c0cfd9c]
  - @wangeditor-next/core@1.7.12

## 1.6.9

### Patch Changes

- ceeb138: fix path resolve warning
- Updated dependencies [ceeb138]
  - @wangeditor-next/core@1.7.11

## 1.6.8

### Patch Changes

- Updated dependencies [3dbff77]
  - @wangeditor-next/core@1.7.10

## 1.6.7

### Patch Changes

- Updated dependencies [eea16b2]
  - @wangeditor-next/core@1.7.9

## 1.6.6

### Patch Changes

- 75c7366: fix table text align
- Updated dependencies [f111276]
  - @wangeditor-next/core@1.7.8

## 1.6.5

### Patch Changes

- ac57da1: refactor test and build depts
- Updated dependencies [ac57da1]
  - @wangeditor-next/core@1.7.7

## 1.6.4

### Patch Changes

- c7ef2d0: refactor by new eslint rule
- Updated dependencies [c7ef2d0]
  - @wangeditor-next/core@1.7.6

## 1.6.3

### Patch Changes

- Updated dependencies [7d067a0]
  - @wangeditor-next/core@1.7.5

## 1.6.2

### Patch Changes

- 94f8470: revert modify table with hook

## 1.6.1

### Patch Changes

- 52340bc: refactor workflow
- Updated dependencies [52340bc]
  - @wangeditor-next/core@1.7.4

All notable changes to this project will be documented in this file.
See [Conventional Commits](https://conventionalcommits.org) for commit guidelines.

# [1.6.0](https://github.com/wangeditor-next/wangeditor-next/compare/@wangeditor-next/table-module@1.5.3...@wangeditor-next/table-module@1.6.0) (2024-09-06)

### Bug Fixes

- **table:** can not delete taable when selection in paragraph ([98d47cd](https://github.com/wangeditor-next/wangeditor-next/commit/98d47cdd38f0632a6ebb1df48242763ed73d9bae))

### Features

- **insert table:** add config default select tableFullWidth and tableHeader ([#158](https://github.com/wangeditor-next/wangeditor-next/issues/158)) ([6567fc7](https://github.com/wangeditor-next/wangeditor-next/commit/6567fc7894f158cd3caf07662e9b34dab2a786fd))

## [1.5.3](https://github.com/wangeditor-next/wangeditor-next/compare/@wangeditor-next/table-module@1.5.2...@wangeditor-next/table-module@1.5.3) (2024-09-01)

### Bug Fixes

- resize in full width ([5529fa1](https://github.com/wangeditor-next/wangeditor-next/commit/5529fa1e94175c044583c669bd07156cd46d2032))

## [1.5.2](https://github.com/wangeditor-next/wangeditor-next/compare/@wangeditor-next/table-module@1.5.1...@wangeditor-next/table-module@1.5.2) (2024-08-29)

### Bug Fixes

- **table:** Compatible with more types ([0054352](https://github.com/wangeditor-next/wangeditor-next/commit/005435267e5d00e2e1d97aba33069a0820db4aeb)), closes [/github.com/wangeditor-next/wangeditor-next-next/issues/146#issuecomment-2309433045](https://github.com//github.com/wangeditor-next/wangeditor-next-next/issues/146/issues/issuecomment-2309433045)

### Reverts

- Revert "chore: modify package publish config" ([7e2785e](https://github.com/wangeditor-next/wangeditor-next/commit/7e2785ede4512e19f8a337e745440e7bf9de2f30))

## [1.5.1](https://github.com/wangeditor-next/wangeditor-next/compare/@wangeditor-next/table-module@1.5.0...@wangeditor-next/table-module@1.5.1) (2024-08-25)

### Bug Fixes

- **table:** add default columnWidths by first row ([3dadf67](https://github.com/wangeditor-next/wangeditor-next/commit/3dadf6760d81f75053dac469813a811946efdf81))

# [1.5.0](https://github.com/wangeditor-next/wangeditor-next/compare/@wangeditor-next/table-module@1.3.8...@wangeditor-next/table-module@1.5.0) (2024-08-15)

### Bug Fixes

- add table cell border default property ([f6a26d8](https://github.com/wangeditor-next/wangeditor-next/commit/f6a26d8bdf2f7aaa5b43276f7124a9bac1c5dcdc))
- change table proerty align style ([fde2a69](https://github.com/wangeditor-next/wangeditor-next/commit/fde2a69e34abde08a209211c2643f6c5071ee233))
- **table module:** deselect selection causes setHtml error ([d2d1f1b](https://github.com/wangeditor-next/wangeditor-next/commit/d2d1f1b0328b8dbe3f111ba3fbc0b48d4fe53e7d))
- delete enrty table unselect logic in withselection ([ef5afee](https://github.com/wangeditor-next/wangeditor-next/commit/ef5afeeda57fd6535d7a186fa55eb8d8043a427d))

### Features

- add table minWidth config ([b89eb98](https://github.com/wangeditor-next/wangeditor-next/commit/b89eb9876cafb40993e31d8bd441088351ad52fe))
- table echo width adaptation ([fcefce4](https://github.com/wangeditor-next/wangeditor-next/commit/fcefce46173e857f7d76e7820b39dcaae394b231))
- **table module:** add table property setting ([48d0f3b](https://github.com/wangeditor-next/wangeditor-next/commit/48d0f3b3a84b304c7f0aad613fc8cbaffb1f1914))

# [1.4.0](https://github.com/wangeditor-next/wangeditor-next/compare/@wangeditor-next/table-module@1.3.8...@wangeditor-next/table-module@1.4.0) (2024-08-11)

### Bug Fixes

- **table module:** deselect selection causes setHtml error ([d2d1f1b](https://github.com/wangeditor-next/wangeditor-next/commit/d2d1f1b0328b8dbe3f111ba3fbc0b48d4fe53e7d))
- delete enrty table unselect logic in withselection ([ef5afee](https://github.com/wangeditor-next/wangeditor-next/commit/ef5afeeda57fd6535d7a186fa55eb8d8043a427d))

### Features

- add table minWidth config ([b89eb98](https://github.com/wangeditor-next/wangeditor-next/commit/b89eb9876cafb40993e31d8bd441088351ad52fe))
- table echo width adaptation ([fcefce4](https://github.com/wangeditor-next/wangeditor-next/commit/fcefce46173e857f7d76e7820b39dcaae394b231))
- **table module:** add table property setting ([48d0f3b](https://github.com/wangeditor-next/wangeditor-next/commit/48d0f3b3a84b304c7f0aad613fc8cbaffb1f1914))

## [1.3.9](https://github.com/wangeditor-next/wangeditor-next/compare/@wangeditor-next/table-module@1.3.8...@wangeditor-next/table-module@1.3.9) (2024-08-08)

### Bug Fixes

- delete enrty table unselect logic in withselection ([ef5afee](https://github.com/wangeditor-next/wangeditor-next/commit/ef5afeeda57fd6535d7a186fa55eb8d8043a427d))

## [1.3.8](https://github.com/wangeditor-next/wangeditor-next/compare/@wangeditor-next/table-module@1.3.7...@wangeditor-next/table-module@1.3.8) (2024-08-03)

### Bug Fixes

- **multi editor:** clear selection ([b7b2fe7](https://github.com/wangeditor-next/wangeditor-next/commit/b7b2fe76de7e4afd1f3370eafdf1a0d4175f22bf))
- issues48 setHtml table error ([475fa1b](https://github.com/wangeditor-next/wangeditor-next/commit/475fa1bc9369d11810edfd5f2cbad7717b188ce3))

## [1.3.7](https://github.com/wangeditor-next/wangeditor-next/compare/@wangeditor-next/table-module@1.3.6...@wangeditor-next/table-module@1.3.7) (2024-07-27)

### Bug Fixes

- sethtml error ([cf3f066](https://github.com/wangeditor-next/wangeditor-next/commit/cf3f066aed15a72db2051fb832fd0f68811cd3c9))

## [1.3.6](https://github.com/wangeditor-next/wangeditor-next/compare/@wangeditor-next/table-module@1.3.4...@wangeditor-next/table-module@1.3.6) (2024-07-21)

### Bug Fixes

- **table module:** unable to delete list after table ([fcfce4b](https://github.com/wangeditor-next/wangeditor-next/commit/fcfce4b9cecb16919929ab635d66b020eea14308))

## [1.3.5](https://github.com/wangeditor-next/wangeditor-next/compare/@wangeditor-next/table-module@1.3.4...@wangeditor-next/table-module@1.3.5) (2024-07-21)

### Bug Fixes

- **table module:** unable to delete list after table ([fcfce4b](https://github.com/wangeditor-next/wangeditor-next/commit/fcfce4b9cecb16919929ab635d66b020eea14308))

## [1.3.4](https://github.com/wangeditor-next/wangeditor-next/compare/@wangeditor-next/table-module@1.3.2...@wangeditor-next/table-module@1.3.4) (2024-07-19)

### Bug Fixes

- ** table :** unable to delete when the first child is a table ([a219456](https://github.com/wangeditor-next/wangeditor-next/commit/a21945638f74abc64220e81d31932809de3a745d))
- Bug-issues 40, paste table html ([a404ed2](https://github.com/wangeditor-next/wangeditor-next/commit/a404ed259bf2426d9a88cd6c879d8ab52b5101c7))
- remove console ([4f64cb3](https://github.com/wangeditor-next/wangeditor-next/commit/4f64cb37cabe51f338893a2622ff6b29eb2ca6d7))

### Performance Improvements

- **parse table:** add null value checks ([92d2865](https://github.com/wangeditor-next/wangeditor-next/commit/92d2865164ad91bb6124219289189142b63112d8))

## [1.3.3](https://github.com/wangeditor-next/wangeditor-next/compare/@wangeditor-next/table-module@1.3.2...@wangeditor-next/table-module@1.3.3) (2024-07-16)

### Bug Fixes

- Bug-issues 40, paste table html ([a404ed2](https://github.com/wangeditor-next/wangeditor-next/commit/a404ed259bf2426d9a88cd6c879d8ab52b5101c7))
- remove console ([4f64cb3](https://github.com/wangeditor-next/wangeditor-next/commit/4f64cb37cabe51f338893a2622ff6b29eb2ca6d7))

### Performance Improvements

- **parse table:** add null value checks ([92d2865](https://github.com/wangeditor-next/wangeditor-next/commit/92d2865164ad91bb6124219289189142b63112d8))

## [1.3.2](https://github.com/wangeditor-next/wangeditor-next/compare/@wangeditor-next/table-module@1.3.0...@wangeditor-next/table-module@1.3.2) (2024-07-15)

**Note:** Version bump only for package @wangeditor-next/table-module

## [1.3.1](https://github.com/wangeditor-next/wangeditor-next/compare/@wangeditor-next/table-module@1.3.0...@wangeditor-next/table-module@1.3.1) (2024-07-14)

**Note:** Version bump only for package @wangeditor-next/table-module

# [1.3.0](https://github.com/wangeditor-next/wangeditor-next/compare/@wangeditor-next/table-module@1.2.1...@wangeditor-next/table-module@1.3.0) (2024-07-11)

### Bug Fixes

- Correct the typo in the 'split cell' localization string. ([451a481](https://github.com/wangeditor-next/wangeditor-next/commit/451a481373cdd6465ddce28ed2e15a74fe1b944a))
- lint —fix & test tuning ([26c254b](https://github.com/wangeditor-next/wangeditor-next/commit/26c254bbc5b1736bb636766f2fbf1c67e5815a38))
- pass the test: table ([4cd9917](https://github.com/wangeditor-next/wangeditor-next/commit/4cd9917d4ae46ca0c5bfde7a453985ffa30ff909))

### Features

- add Table Props[columnWidths] & toHTML add display:none ([4956621](https://github.com/wangeditor-next/wangeditor-next/commit/4956621ba777dfd9f6cfae568a280813361161b3))
- Table add merge / split cell ([26250fa](https://github.com/wangeditor-next/wangeditor-next/commit/26250faaa6fbbbdd39a4d5c28364df9d944596bd))

## [1.2.1](https://github.com/wangeditor-next/wangeditor-next/compare/@wangeditor-next/table-module@1.2.0...@wangeditor-next/table-module@1.2.1) (2024-06-22)

**Note:** Version bump only for package @wangeditor-next/table-module

# 1.2.0 (2024-05-19)

### Bug Fixes

- ** table-module issue 4376:** 修复 点击 table 左边边缘处报错无效 slate ([c79d97e](https://github.com/wangeditor-next/wangeditor-next/commit/c79d97e9ad450e340962732ac11338d1e1672c4d))
- 部分菜单 disabled ([87f1233](https://github.com/wangeditor-next/wangeditor-next/commit/87f12332a087072406c1988dc5cef2eae8335375))
- 插入表格会删掉去掉 issue 4711 ([d4fac4e](https://github.com/wangeditor-next/wangeditor-next/commit/d4fac4efd06480457a95c2b06e7472cf6204de58))
- 从表格后面删除，删除最后一个单元格 ([b327fcd](https://github.com/wangeditor-next/wangeditor-next/commit/b327fcd4669b1b1fad0e8b38b7d88db04c300e37))
- 单元格内包含复杂样式内容时按tab未跳转到下一个单元格 ([db5e6f2](https://github.com/wangeditor-next/wangeditor-next/commit/db5e6f20c2c081d193fa80077f91d121be98c2a0))
- 更新各包之间依赖版本 ([75c552c](https://github.com/wangeditor-next/wangeditor-next/commit/75c552cc8ed54765bebb86a7ec5329a7fc79e85f))
- 两个表格不能紧挨着 ([5955b61](https://github.com/wangeditor-next/wangeditor-next/commit/5955b614cf92f65c9ebea47e6719047f3c0d27ea))
- 修复 pnpm 安装 @wangeditor/editor 出现警告的问题 ([4087fbe](https://github.com/wangeditor-next/wangeditor-next/commit/4087fbee01c76bdd55e747a5e86c5e4a8d6a8353))
- 移除了每个包下的 publishConfig directory 配置 ([16559f0](https://github.com/wangeditor-next/wangeditor-next/commit/16559f052545c111318be760e64291a521bdcc65))
- 优化 custom-types.d.ts 中类型声明，修复测试文件 ts 报错 ([3a6c455](https://github.com/wangeditor-next/wangeditor-next/commit/3a6c4553245bc734dae1e17d605af389971782a2))
- 优化表格 ([f240ca7](https://github.com/wangeditor-next/wangeditor-next/commit/f240ca71e31ccdea947233a767e3371434af0b6f))
- disabled 时，点击 table 会弹出菜单栏 ([9aa4b80](https://github.com/wangeditor-next/wangeditor-next/commit/9aa4b80a8c3cd29ca57dd62d69f5811868998f5c))
- parse html - 有些 elem children 需要过滤 ([63cbb80](https://github.com/wangeditor-next/wangeditor-next/commit/63cbb804c8c7a778a4ee1f4ba8717a11b4b6b5a3))
- rename es module filename ([1821d4e](https://github.com/wangeditor-next/wangeditor-next/commit/1821d4eef49e64efcb41b848849ca7a5e6472044))
- table - 粘贴合并单元格的表格 ([56ecb63](https://github.com/wangeditor-next/wangeditor-next/commit/56ecb6392510d433e092653f0f08183361778a3d))
- table - disabled ([2b8717c](https://github.com/wangeditor-next/wangeditor-next/commit/2b8717c9a1c6853a3311fa6a667df6e0e75b61ee))
- table - elemToHtml ([e36e609](https://github.com/wangeditor-next/wangeditor-next/commit/e36e6092ef721723169afc8bf0560a47ac9f4dfc))
- table 不能是第一个元素 ([9407b79](https://github.com/wangeditor-next/wangeditor-next/commit/9407b79604163fece99dd96552487d21afd085e7))
- table insertDOMElem ([6c89177](https://github.com/wangeditor-next/wangeditor-next/commit/6c89177878461fd59f128aa44ac175b2a49c3bd6))
- table insertDOMElem ([3a42c37](https://github.com/wangeditor-next/wangeditor-next/commit/3a42c37c3bc38343e3a0b245d2bfb2abed0bd720))
- table-cell 全选 ([1ef4872](https://github.com/wangeditor-next/wangeditor-next/commit/1ef48729e6d99e7414bc89bc4ef0d66c172fc566))
- table内图片拖拽消失问题 ([a700a51](https://github.com/wangeditor-next/wangeditor-next/commit/a700a512fa7149da304f3d7c0ffaad8548a3def9))

### Features

- 表格拖拽列宽 ([46ea2c0](https://github.com/wangeditor-next/wangeditor-next/commit/46ea2c0f831b03ebca5fddfd59d682fed0b3476e))
- basic text paste ([f0a5b98](https://github.com/wangeditor-next/wangeditor-next/commit/f0a5b980c95fa1e2fc59a898c6e0d0723c276c28))
- enter menu ([988fc31](https://github.com/wangeditor-next/wangeditor-next/commit/988fc31f31de3d37dffbf54abb784cceb8e6118d))
- i18n ([c11b244](https://github.com/wangeditor-next/wangeditor-next/commit/c11b2440f91b99d40bca18b675c66a22b6e160c9))
- parse html ([2a5eace](https://github.com/wangeditor-next/wangeditor-next/commit/2a5eace00f33cded50b68e8164748ec2480213fd))
- table module ([a397116](https://github.com/wangeditor-next/wangeditor-next/commit/a397116de73e088232d9c41828f30f8d56a22dd4))
- table module - header + fullWidth ([9a8a0e0](https://github.com/wangeditor-next/wangeditor-next/commit/9a8a0e093af944ee7deab674f47c2ec7baae0e63))
- table内按tab光标换到下一个单元格 ([02421ad](https://github.com/wangeditor-next/wangeditor-next/commit/02421ad7603d20ce8e0d627a0f046c8992ba4934))
- toHtml 机制 ([1c4d872](https://github.com/wangeditor-next/wangeditor-next/commit/1c4d8729f84aaab6a448f23064b34a20596305e9))
- upload video ([ac8e6f8](https://github.com/wangeditor-next/wangeditor-next/commit/ac8e6f8b5258e593714676a6f6be359ba525833c))

## [1.1.4](https://github.com/wangeditor-next/wangeditor-next/compare/@wangeditor/table-module@1.1.3...@wangeditor/table-module@1.1.4) (2022-09-27)

**Note:** Version bump only for package @wangeditor/table-module

## [1.1.3](https://github.com/wangeditor-next/wangeditor-next/compare/@wangeditor/table-module@1.1.2...@wangeditor/table-module@1.1.3) (2022-09-15)

### Bug Fixes

- 插入表格会删掉去掉 issue 4711 ([d4fac4e](https://github.com/wangeditor-next/wangeditor-next/commit/d4fac4efd06480457a95c2b06e7472cf6204de58))

## [1.1.2](https://github.com/wangeditor-next/wangeditor-next/compare/@wangeditor/table-module@1.1.1...@wangeditor/table-module@1.1.2) (2022-09-14)

**Note:** Version bump only for package @wangeditor/table-module

## [1.1.1](https://github.com/wangeditor-next/wangeditor-next/compare/@wangeditor/table-module@1.1.0...@wangeditor/table-module@1.1.1) (2022-07-11)

### Bug Fixes

- disabled 时，点击 table 会弹出菜单栏 ([9aa4b80](https://github.com/wangeditor-next/wangeditor-next/commit/9aa4b80a8c3cd29ca57dd62d69f5811868998f5c))

# [1.1.0](https://github.com/wangeditor-next/wangeditor-next/compare/@wangeditor/table-module@1.0.1...@wangeditor/table-module@1.1.0) (2022-05-25)

### Bug Fixes

- 从表格后面删除，删除最后一个单元格 ([b327fcd](https://github.com/wangeditor-next/wangeditor-next/commit/b327fcd4669b1b1fad0e8b38b7d88db04c300e37))

### Features

- enter menu ([988fc31](https://github.com/wangeditor-next/wangeditor-next/commit/988fc31f31de3d37dffbf54abb784cceb8e6118d))
- 表格拖拽列宽 ([46ea2c0](https://github.com/wangeditor-next/wangeditor-next/commit/46ea2c0f831b03ebca5fddfd59d682fed0b3476e))

## 1.0.1 (2022-04-18)

### Bug Fixes

- 部分菜单 disabled ([87f1233](https://github.com/wangeditor-next/wangeditor-next/commit/87f12332a087072406c1988dc5cef2eae8335375))
- 单元格内包含复杂样式内容时按tab未跳转到下一个单元格 ([db5e6f2](https://github.com/wangeditor-next/wangeditor-next/commit/db5e6f20c2c081d193fa80077f91d121be98c2a0))
- 更新各包之间依赖版本 ([75c552c](https://github.com/wangeditor-next/wangeditor-next/commit/75c552cc8ed54765bebb86a7ec5329a7fc79e85f))
- 两个表格不能紧挨着 ([5955b61](https://github.com/wangeditor-next/wangeditor-next/commit/5955b614cf92f65c9ebea47e6719047f3c0d27ea))
- 修复 pnpm 安装 @wangeditor/editor 出现警告的问题 ([4087fbe](https://github.com/wangeditor-next/wangeditor-next/commit/4087fbee01c76bdd55e747a5e86c5e4a8d6a8353))
- 移除了每个包下的 publishConfig directory 配置 ([16559f0](https://github.com/wangeditor-next/wangeditor-next/commit/16559f052545c111318be760e64291a521bdcc65))
- 优化 custom-types.d.ts 中类型声明，修复测试文件 ts 报错 ([3a6c455](https://github.com/wangeditor-next/wangeditor-next/commit/3a6c4553245bc734dae1e17d605af389971782a2))
- 优化表格 ([f240ca7](https://github.com/wangeditor-next/wangeditor-next/commit/f240ca71e31ccdea947233a767e3371434af0b6f))
- parse html - 有些 elem children 需要过滤 ([63cbb80](https://github.com/wangeditor-next/wangeditor-next/commit/63cbb804c8c7a778a4ee1f4ba8717a11b4b6b5a3))
- rename es module filename ([1821d4e](https://github.com/wangeditor-next/wangeditor-next/commit/1821d4eef49e64efcb41b848849ca7a5e6472044))
- table - 粘贴合并单元格的表格 ([56ecb63](https://github.com/wangeditor-next/wangeditor-next/commit/56ecb6392510d433e092653f0f08183361778a3d))
- table - disabled ([2b8717c](https://github.com/wangeditor-next/wangeditor-next/commit/2b8717c9a1c6853a3311fa6a667df6e0e75b61ee))
- table - elemToHtml ([e36e609](https://github.com/wangeditor-next/wangeditor-next/commit/e36e6092ef721723169afc8bf0560a47ac9f4dfc))
- table 不能是第一个元素 ([9407b79](https://github.com/wangeditor-next/wangeditor-next/commit/9407b79604163fece99dd96552487d21afd085e7))
- table insertDOMElem ([6c89177](https://github.com/wangeditor-next/wangeditor-next/commit/6c89177878461fd59f128aa44ac175b2a49c3bd6))
- table insertDOMElem ([3a42c37](https://github.com/wangeditor-next/wangeditor-next/commit/3a42c37c3bc38343e3a0b245d2bfb2abed0bd720))
- table-cell 全选 ([1ef4872](https://github.com/wangeditor-next/wangeditor-next/commit/1ef48729e6d99e7414bc89bc4ef0d66c172fc566))
- table内图片拖拽消失问题 ([a700a51](https://github.com/wangeditor-next/wangeditor-next/commit/a700a512fa7149da304f3d7c0ffaad8548a3def9))

### Features

- basic text paste ([f0a5b98](https://github.com/wangeditor-next/wangeditor-next/commit/f0a5b980c95fa1e2fc59a898c6e0d0723c276c28))
- i18n ([c11b244](https://github.com/wangeditor-next/wangeditor-next/commit/c11b2440f91b99d40bca18b675c66a22b6e160c9))
- parse html ([2a5eace](https://github.com/wangeditor-next/wangeditor-next/commit/2a5eace00f33cded50b68e8164748ec2480213fd))
- table module ([a397116](https://github.com/wangeditor-next/wangeditor-next/commit/a397116de73e088232d9c41828f30f8d56a22dd4))
- table module - header + fullWidth ([9a8a0e0](https://github.com/wangeditor-next/wangeditor-next/commit/9a8a0e093af944ee7deab674f47c2ec7baae0e63))
- table内按tab光标换到下一个单元格 ([02421ad](https://github.com/wangeditor-next/wangeditor-next/commit/02421ad7603d20ce8e0d627a0f046c8992ba4934))
- toHtml 机制 ([1c4d872](https://github.com/wangeditor-next/wangeditor-next/commit/1c4d8729f84aaab6a448f23064b34a20596305e9))
- upload video ([ac8e6f8](https://github.com/wangeditor-next/wangeditor-next/commit/ac8e6f8b5258e593714676a6f6be359ba525833c))
