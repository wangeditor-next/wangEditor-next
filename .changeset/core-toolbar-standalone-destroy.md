---
'@wangeditor-next/core': patch
---

Release standalone toolbar destroy resources: remove the toolbar's editor event listeners, clear toolbar/editor instance mappings, and clear the container duplicate-creation marker so the toolbar can be recreated on the same container while the editor stays alive.
