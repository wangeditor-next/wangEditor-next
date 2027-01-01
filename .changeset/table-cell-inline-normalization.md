---
'@wangeditor-next/table-module': patch
---

Normalize top-level inline and text children in table cells into paragraphs, and unwrap single-cell 1x1 table fragments when pasting inside a cell so inline-void nodes such as attachments are preserved.
