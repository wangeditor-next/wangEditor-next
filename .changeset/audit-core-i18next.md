---
'@wangeditor-next/core': minor
---

Upgrade the `i18next` dependency to `^26.3.4`, the first release that fixes the `deepExtend`
recursion advisory (no 23.x release is patched).

The exported `t` is now declared with the editor's own `I18nTranslate` interface instead of the
type inferred from `i18next.t`, so i18next's `TFunction` generics no longer leak into
`@wangeditor-next/core` declarations and future i18next majors cannot reshape them. `t(key)`,
`t(key, options)` and `t(key, defaultValue, options)` stay typed; the i18next-23-only overloads
(array keys, `returnObjects` result typing and other generic forms) are no longer described and
need an explicit cast. Translation runtime behavior is unchanged.
