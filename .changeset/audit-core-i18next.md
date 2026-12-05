---
'@wangeditor-next/core': patch
---

Upgrade `i18next` from ^23.0.0 to ^26.3.4 to drop the vulnerable `deepExtend` implementation
(GHSA-6jcc-5g8w-32mx); the 23.x line has no patched release. The editor-facing i18n API is
unchanged, and the exported `t` keeps deriving its type from `i18next.t`. Consumer call forms
(`t(key)`, `t(key, options)`, `t(key, defaultValue, options)` and array keys) were verified to
type-check against both i18next 23 and 26 typings, so no consumer-side changes are required.
