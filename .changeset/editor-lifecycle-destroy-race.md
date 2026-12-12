---
'@wangeditor-next/core': patch
---

Guard the hoverbar and toolbar async initialization against a synchronous editor destroy, cancel pending toolbar debounce work, and let headless or repeatedly destroyed editors finish destroy cleanly without unhandled rejections.
