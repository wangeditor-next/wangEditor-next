import type { IDomEditor, IModuleConf } from '@wangeditor-next/core'
import { Descendant, Element, Text } from 'slate'
// eslint-disable-next-line @typescript-eslint/no-unused-vars
import { jsx } from 'snabbdom'

import { DOMElement } from '../../utils/dom'
import { ImageElement } from './custom-types'

// Paste checks parser selectors before pre-parsing. Only claim image figures,
// so the recursive paste fallback still handles tables and other figures.
const figure = 'figure:not([data-w-e-type])'
const paths = ['> img', '> p > img', '> a > img', '> p > a > img']
const nativeSelector = `${figure}:has(${paths.join(', ')})`

function supportsHas() {
  try {
    document.createElement('figure').matches(nativeSelector)
    return true
  } catch {
    return false
  }
}

// Older engines throw on any matches() call with :has(). Mark only the
// detached figure during import, leaving their existing paste path alone.
const canMatchFigure = supportsHas()
const selector = canMatchFigure ? nativeSelector : 'figure[data-w-e-type="media-figure"]'

export const figurePreParsers: IModuleConf['preParseHtml'] = canMatchFigure
  ? []
  : [
      {
        selector: figure,
        preParseHtml: elem => {
          if (elem.querySelector(paths.map(path => `:scope ${path}`).join(', '))) {
            elem.setAttribute('data-w-e-type', 'media-figure')
          }
          return elem
        },
      },
    ]

// createEditor sets initial content without running Slate normalization.
function withInlineAnchors(children: Descendant[], editor: IDomEditor) {
  const result: Descendant[] = []
  let inline = false

  for (const child of children) {
    const last = result[result.length - 1]

    if (Text.isText(last) && Text.isText(child) && Text.equals(last, child, { loose: true })) {
      result[result.length - 1] = { ...last, text: last.text + child.text }
      continue
    }
    const next = Element.isElement(child) && editor.isInline(child)

    if (next && (!result.length || inline)) {
      result.push({ text: '' })
    }
    result.push(child)
    inline = next
  }
  if (inline) {
    result.push({ text: '' })
  }
  return result
}

// Native linked images may lack the editor's data-href attribute. Keep
// the parsed image (including plugin fields) and its normalized link.
function unwrapImageLink(child: Descendant): Descendant {
  if (!Element.isElement(child) || child.type !== 'link') {
    return child
  }
  const content = child.children.filter(node => !Text.isText(node) || node.text.trim())
  const [media] = content

  if (content.length !== 1 || !Element.isElement(media) || media.type !== 'image') {
    return child
  }
  return { ...(media as ImageElement), href: 'url' in child ? child.url : '' }
}

export function isImageParagraph(node: Descendant) {
  return (
    Element.isElement(node) &&
    node.type === 'paragraph' &&
    node.children.some(child => Element.isElement(child) && child.type === 'image')
  )
}

function parseFigure(elem: DOMElement, children: Descendant[], editor: IDomEditor): Element {
  const body: Element[] = []
  let line: Descendant[] = []
  let separator = false

  function flushLine() {
    if (line.length) {
      body.push({ type: 'paragraph', children: withInlineAnchors(line, editor) })
      line = []
      separator = false
    }
  }

  for (const child of children) {
    if (Text.isText(child) && !child.text.trim()) {
      // Ignore indentation around blocks, but keep words on the same line separate.
      separator = line.length > 0
      continue
    }
    if (Text.isText(child) || editor.isInline(child)) {
      if (separator) {
        line.push({ text: ' ' })
        separator = false
      }
      line.push(unwrapImageLink(child))
      continue
    }
    flushLine()
    if (child.type === 'paragraph') {
      body.push({
        ...child,
        children: withInlineAnchors(child.children.map(unwrapImageLink), editor),
      })
    } else {
      body.push(child)
    }
  }
  flushLine()
  if (body.some(isImageParagraph)) {
    return { type: 'media-figure', children: body }
  }

  return { type: 'paragraph', children: [{ text: elem.textContent || '' }] }
}

export const figureParsers: IModuleConf['parseElemsHtml'] = [
  { selector, parseElemHtml: parseFigure },
  {
    selector: `${selector} > figcaption:not([data-w-e-type])`,
    parseElemHtml: (_elem, children, editor) => ({
      type: 'figure-caption',
      children: withInlineAnchors(children, editor),
    }),
  },
]

export const figureRenderers: IModuleConf['renderElems'] = [
  { type: 'media-figure', renderElem: (_elem, children) => <figure>{children}</figure> },
  { type: 'figure-caption', renderElem: (_elem, children) => <figcaption>{children}</figcaption> },
]

export const figureSerializers: IModuleConf['elemsToHtml'] = [
  {
    type: 'media-figure',
    elemToHtml: (_elem, html, editor) =>
      editor?.getConfig().imageFigureExport === 'paragraphs' ? html : `<figure>${html}</figure>`,
  },
  {
    type: 'figure-caption',
    elemToHtml: (_elem, html, editor) =>
      editor?.getConfig().imageFigureExport === 'paragraphs'
        ? `<p>${html || '<br>'}</p>`
        : `<figcaption>${html}</figcaption>`,
  },
]
