---
'@wangeditor-next/basic-modules': minor
'@wangeditor-next/core': minor
'@wangeditor-next/plugin-float-image': patch
---

Preserve image figures and their editable captions when importing and exporting HTML. The image stays inline in a paragraph inside the figure. Use imageFigureExport set to paragraphs when sharing HTML with older editors. Built-in and floating images now encode HTML attributes and check image links against the editor URL policy. Legacy bare-relative links with an encoded named query are decoded once. Keep the `data-w-e-href-format="raw"` marker on literal paths that share that shape.
