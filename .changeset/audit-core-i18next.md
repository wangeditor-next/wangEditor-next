---
'@wangeditor-next/core': patch
---

Upgrade `i18next` from ^23.0.0 to ^26.3.4 to drop the vulnerable `deepExtend` implementation (GHSA-6jcc-5g8w-32mx). The public i18n API surface used by core (`init`, `addResourceBundle`, `changeLanguage`, `getResourceBundle`, `on`/`off`, `t`) is unchanged, so no consumer-side changes are required.
