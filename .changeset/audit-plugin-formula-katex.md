---
'@wangeditor-next/plugin-formula': patch
---

Upgrade the `katex` devDependency to ^0.19.1 and widen the `katex` peer range to `^0.16.0 || >=0.18.2 <0.18.11 || ^0.19.0`. Version 0.18.11 is deprecated upstream ("Accidentally published with breaking changes") and is excluded explicitly, while 0.16.x and 0.18.2-0.18.10 stay accepted so existing consumers do not hit new peer conflicts.
