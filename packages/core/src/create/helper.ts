/**
 * @description create helper
 * @author wangfupeng
 */

import { Descendant } from 'slate'

import { EditorEvents } from '../config/interface'
import { IDomEditor } from '../editor/interface'
import { getWhiteSpaceValue } from '../parse-html/helper'
import parseElemHtml from '../parse-html/parse-elem-html'
import $, { DOMElement } from '../utils/dom'

// CSS white-space values that keep authored newlines as line breaks.
const KEEP_NEWLINE_WHITE_SPACE = ['pre', 'pre-wrap', 'pre-line', 'break-spaces']
// Subset that also keeps horizontal whitespace runs.
const KEEP_SPACE_WHITE_SPACE = ['pre', 'pre-wrap', 'break-spaces']

// A selector can match several containers, and one container can reserve
// different marker attributes. Track ownership by both element and attribute
// so a stale cleanup cannot remove another reservation's marker.
const ELEMENT_TO_CREATE_RESERVATIONS = new WeakMap<DOMElement, Map<string, object>>()

function setCreateReservation(elem: DOMElement, attrKey: string, reservation: object) {
  const reservations = ELEMENT_TO_CREATE_RESERVATIONS.get(elem) || new Map<string, object>()

  reservations.set(attrKey, reservation)
  ELEMENT_TO_CREATE_RESERVATIONS.set(elem, reservations)
}

function deleteCreateReservation(elem: DOMElement, attrKey: string, reservation: object) {
  const reservations = ELEMENT_TO_CREATE_RESERVATIONS.get(elem)

  if (reservations?.get(attrKey) !== reservation) { return false }

  reservations.delete(attrKey)
  if (reservations.size === 0) { ELEMENT_TO_CREATE_RESERVATIONS.delete(elem) }
  return true
}

/**
 * Normalize one inline text node according to its effective white-space.
 * Authored newlines inside pre/pre-wrap/pre-line/break-spaces become <br> so
 * the parser treats them as content instead of HTML formatting.
 * @param node text node to normalize in place
 */
function normalizeInlineTextNode(node: Text) {
  const whiteSpace = getWhiteSpaceValue(node.parentElement)

  if (!KEEP_NEWLINE_WHITE_SPACE.includes(whiteSpace)) {
    // In running text, a source line break between marks renders as a space.
    node.data = node.data.replace(/[ \t\r\n\f]+/g, run => /[\t\r\n\f]/.test(run) ? ' ' : run)
    return
  }

  const keepSpaces = KEEP_SPACE_WHITE_SPACE.includes(whiteSpace)
  const parts = node.data.split(/\r\n|\r|\n/)

  if (parts.length === 1) {
    if (!keepSpaces) { node.data = node.data.replace(/[ \t\f]+/g, ' ') }
    return
  }

  const fragment = document.createDocumentFragment()

  parts.forEach((part, index) => {
    if (index > 0) { fragment.appendChild(document.createElement('br')) }
    const text = keepSpaces ? part : part.replace(/[ \t\f]+/g, ' ')

    if (text) { fragment.appendChild(document.createTextNode(text)) }
  })
  node.replaceWith(fragment)
}

/**
 * Move each <br> out of its inline wrappers so the paragraph parser turns it
 * into a line-break text node. A <br> left inside a text tag would be parsed as a
 * nested paragraph and then dropped, silently joining the surrounding lines.
 * @param paragraph inline fragment container
 */
function hoistInlineBreaks(paragraph: HTMLElement) {
  Array.from(paragraph.querySelectorAll('br')).forEach(br => {
    while (br.parentNode && br.parentNode !== paragraph) {
      const parent = br.parentNode as Element
      const before = parent.cloneNode(false) as Element

      // Move only the prefix before this break; the rest stays in `parent`,
      // which becomes the suffix wrapper, so k breaks cost O(k) node moves.
      while (parent.firstChild && parent.firstChild !== br) {
        before.appendChild(parent.firstChild)
      }
      const container = parent.parentNode

      if (!container) { break }
      if (before.hasChildNodes()) { container.insertBefore(before, parent) }
      container.insertBefore(br, parent)
      if (!parent.hasChildNodes()) { parent.remove() }
    }
  })
}

/**
 * Whether the fragment carries whitespace that CSS would render, such as a
 * pre-wrap span holding only line breaks. Such content must survive the
 * indentation cleanup below.
 * @param root fragment container
 */
function keepsPreservedWhitespace(root: HTMLElement): boolean {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)

  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const data = (node as CharacterData).data

    if (!data) { continue }
    const whiteSpace = getWhiteSpaceValue((node as Node).parentElement)

    if (whiteSpace === 'pre' || whiteSpace === 'pre-wrap' || whiteSpace === 'break-spaces') {
      return true
    }
    if (whiteSpace === 'pre-line' && /[\r\n]/.test(data)) { return true }
  }

  return false
}

/**
 * Record that an editor child owns this DOM container.
 * Returns a cleanup callback when reserved, or null when already reserved.
 */
function reserveCreate(
  editor: IDomEditor,
  attrKey: string,
  selector: string | DOMElement,
): (() => void) | null {
  // @ts-ignore
  const $elem = $(selector)
  const elements = Array.from($elem as unknown as ArrayLike<DOMElement>)

  if (elements.some(elem => elem.hasAttribute(attrKey))) {
    return null // 有属性，说明已经创建过
  }

  // 至此，说明未创建过，则记录
  const reservation = {}

  elements.forEach(elem => {
    elem.setAttribute(attrKey, 'true')
    setCreateReservation(elem, attrKey, reservation)
  })

  let cleaned = false
  let onDestroyed: () => void = () => {}

  const release = () => {
    if (cleaned) { return }
    cleaned = true
    elements.forEach(elem => {
      if (!deleteCreateReservation(elem, attrKey, reservation)) { return }

      elem.removeAttribute(attrKey)
    })
    editor.off(EditorEvents.DESTROYED, onDestroyed)
  }

  onDestroyed = () => {
    release()
  }

  // 销毁时删除属性
  editor.on(EditorEvents.DESTROYED, onDestroyed)

  return release
}

/**
 * 检查是否重复创建 textarea
 */
export function isRepeatedCreateTextarea(
  editor: IDomEditor,
  selector: string | DOMElement,
): boolean {
  return reserveCreate(editor, 'data-w-e-textarea', selector) === null
}

/**
 * Reserve the toolbar container marker and return its cleanup callback.
 */
export function reserveCreateToolbar(
  editor: IDomEditor,
  selector: string | DOMElement,
): (() => void) | null {
  return reserveCreate(editor, 'data-w-e-toolbar', selector)
}

/**
 * 生成默认 content
 */
export function genDefaultContent() {
  return [
    {
      type: 'paragraph',
      children: [{ text: '' }],
    },
  ]
}

/**
 * html 字符串 -> content
 * @param editor editor
 * @param html html 字符串
 */
export function htmlToContent(editor: IDomEditor, html = '', mode?: 'inline'): Descendant[] {
  const res: Descendant[] = []
  const { sanitizeHtml } = editor.getConfig()

  if (mode === 'inline') {
    // Give the filter the clipboard HTML. Group its result afterwards so root text
    // survives even when the filter unwraps elements or returns only text.
    const container = document.createElement('template')

    container.innerHTML = sanitizeHtml ? sanitizeHtml(html) : html
    const hasText = /[^ \t\r\n\f]/.test(container.content.textContent || '')

    if (!hasText && !container.content.firstElementChild) { return [] }
    const first = container.content.firstChild
    const paragraph = first?.nodeName === 'P' && !first.nextSibling
      ? first as HTMLParagraphElement
      : document.createElement('p')

    if (paragraph !== first) { paragraph.appendChild(container.content) }
    // Indentation around removed content does not make the fragment insertable.
    const keepsWhitespace = keepsPreservedWhitespace(paragraph)

    if (!hasText && !keepsWhitespace && !paragraph.querySelector('br,[data-w-e-type]')) {
      paragraph.textContent = ''
    }
    const walker = document.createTreeWalker(paragraph, NodeFilter.SHOW_TEXT)
    const textNodes: Text[] = []

    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      textNodes.push(node as Text)
    }
    textNodes.forEach(node => normalizeInlineTextNode(node))
    hoistInlineBreaks(paragraph)
    // The block parser reads a lone <br> as an empty line, so keep a sibling
    // text node when the authored content is only a preserved break.
    if (
      keepsWhitespace
      && paragraph.childNodes.length === 1
      && paragraph.firstChild?.nodeName === 'BR'
    ) {
      paragraph.appendChild(document.createTextNode(''))
    }
    const parsed = parseElemHtml($(paragraph), editor, true)

    return Array.isArray(parsed) ? parsed : [parsed]
  }

  // 空白内容
  if (html === '') { html = '<p><br></p>' }

  // 非 HTML 格式，文本格式，用 <p> 包裹
  if (html.indexOf('<') !== 0) {
    html = html
      .split(/\n/)
      .map(line => `<p>${line}</p>`)
      .join('')
  }

  html = sanitizeHtml ? sanitizeHtml(html) : html

  const $content = $(`<div>${html}</div>`)
  const list = Array.from($content.children())

  list.forEach(child => {
    const $child = $(child)
    const parsedRes = parseElemHtml($child, editor)

    if (Array.isArray(parsedRes)) {
      parsedRes.forEach(el => res.push(el))
    } else {
      res.push(parsedRes)
    }
  })

  return res
}

/**
 * 初始化内容（要在 config 和 plugins 后面）
 */
export function initializeContent(editor: IDomEditor, options: { html?: string, content?: Descendant[] }) {
  const { html, content } = options
  let initialContent: Descendant[] | undefined
  // 初始化内容（要在 config 和 plugins 后面）

  if (html != null) {
    // 传入 html ，转换为 JSON content
    initialContent = htmlToContent(editor, html)
  } else if (content && content.length) {
    initialContent = content // 传入 JSON content
  }

  if (initialContent) {
    editor.children = editor.transformInitialContent
      ? editor.transformInitialContent(initialContent)
      : initialContent
  }

  if (editor.children.length === 0) {
    editor.children = genDefaultContent() // 默认内容
  }
}
