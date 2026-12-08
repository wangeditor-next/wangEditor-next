/**
 * @description create helper
 * @author wangfupeng
 */

import { Descendant } from 'slate'

import { EditorEvents } from '../config/interface'
import { IDomEditor } from '../editor/interface'
import parseElemHtml from '../parse-html/parse-elem-html'
import $, { DOMElement } from '../utils/dom'

function isRepeatedCreate(
  editor: IDomEditor,
  attrKey: string,
  selector: string | DOMElement,
): boolean {
  // @ts-ignore
  const $elem = $(selector)

  if ($elem.attr(attrKey)) {
    return true // 有属性，说明已经创建过
  }

  // 至此，说明未创建过，则记录
  $elem.attr(attrKey, 'true')

  // 销毁时删除属性
  editor.on(EditorEvents.DESTROYED, () => {
    $elem.removeAttr(attrKey)
  })

  return false
}

/**
 * 检查是否重复创建 textarea
 */
export function isRepeatedCreateTextarea(
  editor: IDomEditor,
  selector: string | DOMElement,
): boolean {
  return isRepeatedCreate(editor, 'data-w-e-textarea', selector)
}

/**
 * 检查是否重复创建 toolbar
 */
export function isRepeatedCreateToolbar(
  editor: IDomEditor,
  selector: string | DOMElement,
): boolean {
  return isRepeatedCreate(editor, 'data-w-e-toolbar', selector)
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
    if (!hasText && !paragraph.querySelector('br,[data-w-e-type]')) { paragraph.textContent = '' }
    const walker = document.createTreeWalker(paragraph, NodeFilter.SHOW_TEXT)

    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      // In running text, a source line break between marks renders as a space.
      const text = node as Text

      text.data = text.data.replace(/[ \t\r\n\f]+/g, run => /[\t\r\n\f]/.test(run) ? ' ' : run)
    }
    const parsed = parseElemHtml($(paragraph), editor)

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
