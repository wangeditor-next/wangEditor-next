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

When you paste a complete figure copied from the editor into a caption, the new figure
goes after the current one. Any selected caption text is replaced. With `maxLength`,
the editor keeps the leading whole blocks that fit. If the first block is too large,
the selection and its text stay intact.

Images outside figures, upload settings and typed video figures are unchanged. A registered
float-image plugin still handles the image itself. This covers single images, not galleries,
arbitrary figure markup or a new toolbar command. In browsers without CSS `:has()`, use
`setHtml` for figures. Pasting raw HTML there keeps the previous recursive paste behavior.
