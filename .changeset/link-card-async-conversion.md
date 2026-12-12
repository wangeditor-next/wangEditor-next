---
'@wangeditor-next/plugin-link-card': patch
---

Fix link-card conversion when the document changes while the card info is loading. The card now replaces the original link position instead of the current caret, the caret lands on the card when it was inside the converted link, and the link is kept when it was edited or removed, the editor was destroyed, or the host is a nested container such as a table cell (link-card is a top-level block and is skipped there). Concurrent conversions of different links in the same block now keep their pending positions and selections intact.
