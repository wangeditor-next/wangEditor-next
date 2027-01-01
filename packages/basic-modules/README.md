# wangEditor basic-modules

Basic modules built in [wangeditor-next](https://wangeditor-next.github.io/docs/) by default.

## Image figures

Pass a native image figure to `createEditor({ html })` or `editor.setHtml(html)`:

```html
<figure>
  <img src="data:image/gif;base64,R0lGODlhAQABAAD/ACwAAAAAAQABAAACADs=" alt="Map">
  <figcaption>North <strong>and south</strong></figcaption>
</figure>
```

The editor groups a paragraph containing the existing inline image and an optional editable
caption in a `media-figure` block. The `figure-caption` block can come first or last and
supports inline marks and links. `getHtml()` writes the image inside a `<p>` in the figure
and keeps an empty caption distinct from an absent one. Deleting the image leaves the
caption as ordinary text. Deleting the entire figure removes both. Backspace and Delete
at the shared edge of two figures keep their images and captions separate.

When you paste a complete figure copied from the editor into a caption or the image
paragraph, it goes after the current figure and replaces any selected text there.
When the selection crosses a figure boundary, unselected text stays on its original
side of the inserted figure. A caption left without its image becomes ordinary text.
For figures copied from the editor, `maxLength` keeps the leading whole blocks that fit.
If the first block is too large, the paste leaves the selection and its text intact.
Raw HTML paste truncates by character count before parsing, so a caption can be shortened.

### Relative image links

Both built-in and floating images read legacy whole-URL encodings in `data-href`.
For an unmarked bare path without literal URL delimiters, an encoded query with a
named first parameter is treated as legacy. For example, `map%3Fq%3Da%2526b` becomes
`map?q=a%26b` once. A lone encoded question mark, as in `report%3Fdraft`, stays
part of the path. Supply `report?draft` if the query was intended.

An unmarked path can mean either format. To keep a literal path that looks like
a legacy encoding, set `data-w-e-href-format="raw"` on the image. Both serializers
add this marker when needed. Preserve it in any HTML filters. It only controls
decoding and does not change the link policy.

### Sharing HTML with older editors

The default `imageFigureExport: 'figure'` preserves the native figure and caption.
Older editors can silently discard the image and caption formatting when they save this
HTML. Before sharing documents with older clients, configure **every new writer** to use
`imageFigureExport: 'paragraphs'` in its editor config. Both `getHtml()`
and `getHtmlWithId()` then export ordinary paragraphs in source order, with the image
and formatted caption intact. This preserves content but loses figure grouping on reload.
Keep the native original if grouping matters. Convert existing native HTML with an updated
reader before exposing it to older writers, or prevent those clients from saving it.
Both HTML exporters follow the current setting, even after a previous export. Changing
the setting does not convert Slate JSON or restore grouping lost on a previous save.

Upgrade core, basic-modules and the optional float-image plugin together. Both image
serializers encode attribute values and apply the editor's link policy to image links.
Upload settings and typed video figures are unchanged. This covers single images, not
galleries or arbitrary figure markup. In browsers without CSS `:has()`, use `setHtml`
for figures. Pasting raw HTML there keeps the previous recursive paste behavior.
