---
'@wangeditor-next/editor-for-vue': patch
---

Auto-destroy the Vue 3 `<Editor>` instance and standalone `<Toolbar>` instance on component unmount (and when `<Toolbar>` switches or clears its `editor` prop) so listeners, DOM state, and container guards are released and remounting works cleanly.

Unmount timing boundary: automatic cleanup runs in `onBeforeUnmount` so `@onDestroyed` continues to fire once for the parent component; if a parent manually calls `editor.destroy()` in a later unmount hook (such as `onUnmounted`), it degrades to an idempotent no-op with no errors while the external editor reference is already marked destroyed.
