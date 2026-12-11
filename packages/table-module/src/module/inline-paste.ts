import { DomEditor, htmlToContent, IDomEditor, TEXT_TAGS } from '@wangeditor-next/core'
import { Element, Node, Transforms } from 'slate'

import { isSupportedTableCellBlock } from './helpers'

const INLINE_SELECTOR = [...TEXT_TAGS, 'a', 'code'].join(',')

function fitParagraph(editor: IDomEditor, paragraph: Element, textLength: number): Element | null {
  const budget = DomEditor.getLeftLengthOfMaxLength(editor)

  if (budget <= 0) { return null }
  if (textLength <= budget) { return paragraph }

  // Use the same UTF-16 offsets as Slate and the editor's length guard. Slicing a
  // range of the detached paragraph retains marks and nested inline elements.
  const [, start] = Node.first(paragraph, [])
  let remaining = budget

  for (const [leaf, path] of Node.texts(paragraph)) {
    if (remaining <= leaf.text.length) {
      // A UTF-16 budget may end in the middle of a surrogate pair.
      const previousUnit = leaf.text.charCodeAt(remaining - 1)
      const endsBetweenPair = previousUnit >= 0xd800 && previousUnit <= 0xdbff
      const offset = endsBetweenPair ? remaining - 1 : remaining

      if (offset === 0 && remaining === budget) { return null }
      const children = Node.fragment(paragraph, {
        anchor: { path: start, offset: 0 },
        focus: { path, offset },
      })

      return { ...paragraph, children }
    }
    remaining -= leaf.text.length
  }
  return null
}

export function insertInlineCellHtml(
  editor: IDomEditor,
  template: HTMLTemplateElement,
  html: string,
  plain: string
): boolean {
  const { content } = template

  if (
    !content.querySelector(INLINE_SELECTOR) ||
    content.querySelector(`:not(${INLINE_SELECTOR},br,meta[charset])`)
  ) {
    return false
  }

  const [paragraph] = htmlToContent(editor, html, 'inline')

  if (!Element.isElement(paragraph) || !isSupportedTableCellBlock(editor, paragraph)) { return true }
  const textLength = Node.string(paragraph).length

  if (textLength || Array.from(Node.elements(paragraph)).some(([el]) => editor.isVoid(el))) {
    const fitted = fitParagraph(editor, paragraph, textLength)

    if (fitted) { Transforms.insertFragment(editor, [fitted]) }
  } else if (
    plain &&
    !/[^ \t\r\n\f]/.test(content.textContent || '') &&
    !content.querySelector('br,[data-w-e-type]')
  ) {
    // A genuinely empty HTML flavor may accompany useful plain text. Escape
    // the alternative before applying the configured filter, then read only text.
    const span = document.createElement('span')
    const { sanitizeHtml } = editor.getConfig()

    span.textContent = plain
    template.innerHTML = sanitizeHtml ? sanitizeHtml(span.outerHTML) : span.outerHTML
    const approved = content.textContent

    if (approved) { editor.insertText(approved) }
  }
  // Filtering or the length limit can reject the whole payload. In that case
  // keep the selection intact and never restore the unfiltered plain alternative.
  return true
}
