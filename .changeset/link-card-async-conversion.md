---
'@wangeditor-next/plugin-link-card': patch
---

Fix link-card conversion when the document changes while the card info is loading. The card now replaces the original link position instead of the current caret, and the link is kept when it was edited, removed or the editor was destroyed during the request.
